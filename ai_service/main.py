from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
import io
from PIL import Image
import pytesseract
import re
import json
import os
from typing import List, Dict, Any
from fuzzywuzzy import fuzz, process  # Kullanılıyor

# Tesseract yolu: konteyner içinde /usr/bin/tesseract, lokal Windows'ta varsayılan kurulum
DEFAULT_TESSERACT = r"/usr/bin/tesseract"
WINDOWS_TESSERACT = r"C:\\Program Files\\Tesseract-OCR\\tesseract.exe"

if os.path.exists(DEFAULT_TESSERACT):
    pytesseract.pytesseract.tesseract_cmd = DEFAULT_TESSERACT
elif os.path.exists(WINDOWS_TESSERACT):
    pytesseract.pytesseract.tesseract_cmd = WINDOWS_TESSERACT
else:
    # Varsayılan bırakılır; hata mesajı FastAPI yanıtında görülecektir
    print(f"[WARN] Tesseract not found at {DEFAULT_TESSERACT} or {WINDOWS_TESSERACT}. Relying on system PATH.")

app = FastAPI()

# --- ÜRÜN İSİMLERİNİ JSON DOSYASINDAN YÜKLEME ---
def load_product_names() -> List[str]:
    """
    data/products.json dosyasından ürün isimlerini yükler.
    Dosya bulunamazsa boş liste döndürür.
    """
    # Önce ai_service içindeki data klasörünü dene, sonra proje kökündeki data'ya düş
    current_dir = os.path.dirname(os.path.abspath(__file__))
    local_products = os.path.join(current_dir, "data", "products.json")
    root_products = os.path.join(os.path.dirname(current_dir), "data", "products.json")
    products_file = local_products if os.path.exists(local_products) else root_products
    
    try:
        if os.path.exists(products_file):
            with open(products_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
                return data.get("products", [])
        else:
            print(f"[WARNING] Ürün dosyası bulunamadı: {products_file}")
            return []
    except Exception as e:
        print(f"[ERROR] Ürün dosyası okunurken hata: {e}")
        return []

# Ürün isimlerini yükle
STANDARD_PRODUCT_NAMES = load_product_names()


# -----------------------------------------------------------

def match_product_name_only(ocr_product_name: str) -> Dict[str, Any]:
    """
    OCR ile okunan ürün adını, standart listedeki en yakın eşleşmeyle eşleştirir.
    
    Args:
        ocr_product_name: OCR tarafından okunan ham ürün adı
    
    Returns:
        {
            "matched": bool,           # Eşleşme başarılı mı?
            "original": str,           # Orijinal okunan isim
            "standard_name": str,      # Listedeki eşleşen isim
            "confidence": float        # Eşleşme yüzdesi (0-100)
        }
    """
    cleaned_name = ocr_product_name.strip().upper()
    
    # Boş kontrol
    if not cleaned_name or not STANDARD_PRODUCT_NAMES:
        return {
            "matched": False,
            "original": cleaned_name,
            "standard_name": cleaned_name,
            "confidence": 0
        }

    # process.extractOne: En iyi eşleşmeyi ve skorunu döndürür.
    # fuzz.ratio: Levenshtein mesafesi tabanlı basit oranlama kullanır.
    match_result = process.extractOne(cleaned_name, STANDARD_PRODUCT_NAMES, scorer=fuzz.ratio)

    if match_result:
        standard_name = match_result[0]
        confidence = match_result[1]
        
        # En az %70 eşleşme skoru gereklidir.
        if confidence >= 70:
            return {
                "matched": True,
                "original": ocr_product_name,
                "standard_name": standard_name,
                "confidence": confidence
            }
    
    # Yeterli eşleşme bulunamazsa
    return {
        "matched": False,
        "original": ocr_product_name,
        "standard_name": cleaned_name,
        "confidence": 0
    }


# --- REVİZE EDİLMİŞ AYIKLAMA FONKSİYONU ---
def parse_text_to_items_simplified(raw_text: str) -> List[Dict[str, Any]]:
    """
    Ham metni analiz eder, 'Ürün Adı', 'Miktar', 'Birim' listesini döndürür
    ve Ürün Adını listedeki eşleşen isimle standardize eder.
    """
    items = []
    UNITS = r'(KG|kg|ADET|adet|KOLİ|koli|LİTRE|L|metre|m|PAKET)\b'
    lines = raw_text.strip().split('\n')

    for line in lines:
        line = line.strip()
        if not line:
            continue

        quantity = 1.0
        unit = "ADET"
        product_name_ocr = line
        
        # Birim ile eşleşen satırları ara (miktar + birim formatı)
        match = re.search(r'(\d+[\.,]?\d*)\s*(' + UNITS + r')\s*$', line, re.IGNORECASE)

        if match:
            # Birim bulundu - miktar ve birim'i çıkar
            quantity_str = match.group(1).replace(',', '.')
            unit = match.group(2).upper()

            try:
                quantity = float(quantity_str)
            except ValueError:
                continue

            product_name_ocr = line[:match.start()].strip()
        else:
            # Birim bulunamadı - satırın tamamı ürün adı olabilir
            # Veya satırda miktar bile olmayabilir
            product_name_ocr = line

        if product_name_ocr:
            # *** ÜRÜN ADI EŞLEŞTIRMESI (LİSTEDEKİ İSİM DÖNDÜRÜLÜR) ***
            match_info = match_product_name_only(product_name_ocr)
            
            items.append({
                "productName": match_info["standard_name"],      # Listedeki eşleşen isim
                "originalName": match_info["original"],          # Orijinal okunan isim
                "matched": match_info["matched"],                # Eşleşme başarılı mı?
                "confidence": match_info["confidence"],          # Eşleşme yüzdesi
                "quantity": quantity,
                "unit": unit
            })

    return items


# --- FASTAPI ENDPOINT'LERİ (Değişiklik yok) ---
@app.get("/health")
async def health_check():
    """Health check endpoint for the AI service"""
    return {"status": "healthy", "service": "ai_service"}


@app.post("/api/ai/analyze-image")
async def analyze_image_for_ocr(file: UploadFile = File(...)):
    image_bytes = await file.read()

    try:
        # Görüntüyü PIL nesnesine çevir
        image = Image.open(io.BytesIO(image_bytes))

        print(f"\n{'=' * 60}")
        print(f"[OCR] Görüntü alındı: {file.filename}")

        # OCR ile ham metni al
        raw_text = pytesseract.image_to_string(image, lang='tur')  # Türkçe dil desteği

        print("[OCR] Ham metin:\n" + raw_text)

        # Basitleştirilmiş NLP/RegEx ile ham metni yapılandırılmış listeye dönüştür
        parsed_items = parse_text_to_items_simplified(raw_text)

        print(f"\n[NLP] Parse edilmiş {len(parsed_items)} öğe.")
        for item in parsed_items:
            # Güncel log çıktısı: Eşleştirme detayları
            if item['matched']:
                print(f"  ✓ '{item['originalName']}' → '{item['productName']}' (Eşleşme: {item['confidence']:.0f}%)")
            else:
                print(f"  ✗ '{item['originalName']}' → '{item['productName']}' (Eşleşme başarısız)")
            print(f"    Miktar: {item['quantity']} {item['unit']}")
        print(f"{'=' * 60}\n")

        return {
            "status": "Başarıyla analiz edildi",
            "raw_text": raw_text,
            "parsed_items": parsed_items,
            "total_items_count": len(parsed_items)
        }

    except pytesseract.TesseractError as e:
        return_detail = f"OCR Motor Hatası (TesseractError): Tesseract bulunamadı veya 'tur' dil paketi eksik. Yolu kontrol edin: {pytesseract.pytesseract.tesseract_cmd}. Hata Detayı: {str(e)}"
        print(f"[ERROR] Tesseract Hata Detayı: {return_detail}")
        raise HTTPException(status_code=500, detail=return_detail)

    except Exception as e:
        error_type = type(e).__name__
        return_detail = f"Görüntü işlenirken kritik hata oluştu: {error_type}: {e}"
        print(f"[ERROR] Genel Hata Detayı: {return_detail}")
        raise HTTPException(status_code=500, detail=return_detail)


# --- Metin Analizi Request Model ---
class TextAnalysisRequest(BaseModel):
    text: str


@app.post("/api/ai/analyze-text")
async def analyze_text_for_orders(request: TextAnalysisRequest):
    """
    Metin üzerinden sipariş analizi yapar.
    Kullanıcının girdiği metni parse edip ürün listesine dönüştürür.
    """
    raw_text = request.text.strip()
    
    if not raw_text:
        raise HTTPException(status_code=400, detail="Metin boş olamaz.")
    
    try:
        print(f"\n{'=' * 60}")
        print(f"[TEXT ANALYSIS] Metin alındı")
        print(f"[TEXT] Ham metin:\n{raw_text}")
        
        # Basitleştirilmiş NLP/RegEx ile ham metni yapılandırılmış listeye dönüştür
        parsed_items = parse_text_to_items_simplified(raw_text)
        
        print(f"\n[NLP] Parse edilmiş {len(parsed_items)} öğe.")
        for item in parsed_items:
            if item['matched']:
                print(f"  ✓ '{item['originalName']}' → '{item['productName']}' (Eşleşme: {item['confidence']:.0f}%)")
            else:
                print(f"  ✗ '{item['originalName']}' → '{item['productName']}' (Eşleşme başarısız)")
            print(f"    Miktar: {item['quantity']} {item['unit']}")
        print(f"{'=' * 60}\n")
        
        return {
            "status": "Başarıyla analiz edildi",
            "raw_text": raw_text,
            "parsed_items": parsed_items,
            "total_items_count": len(parsed_items)
        }
        
    except Exception as e:
        error_type = type(e).__name__
        return_detail = f"Metin işlenirken hata oluştu: {error_type}: {e}"
        print(f"[ERROR] Metin Analizi Hatası: {return_detail}")
        raise HTTPException(status_code=500, detail=return_detail)


@app.get("/api/ai/products")
async def list_products():
    """data/products.json'dan yüklenen standart ürün isimlerini döndürür."""
    return {
        "products": STANDARD_PRODUCT_NAMES,
        "count": len(STANDARD_PRODUCT_NAMES)
    }