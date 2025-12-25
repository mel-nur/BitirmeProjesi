package com.melikenur.bitirmeProjesi.service;

import com.melikenur.bitirmeProjesi.dto.AiResponse;
import com.melikenur.bitirmeProjesi.dto.ParsedItemDTO;
import com.melikenur.bitirmeProjesi.dto.ProductCatalogResponse;
import com.melikenur.bitirmeProjesi.entity.Product;
import com.melikenur.bitirmeProjesi.entity.OurCompany;
import com.melikenur.bitirmeProjesi.entity.OrderItemDetail;
import com.melikenur.bitirmeProjesi.repository.ProductRepository;
import com.melikenur.bitirmeProjesi.repository.OurCompanyRepository;
import com.melikenur.bitirmeProjesi.repository.OrderItemDetailRepository;
import com.melikenur.bitirmeProjesi.util.AuthUtil;
import org.springframework.beans.factory.annotation.Autowired;
import com.melikenur.bitirmeProjesi.service.SalesOrderService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProductService {

    // Python servisinin adresi (application.properties'ten okunmalıdır)
    @Value("${ai.service.url}")
    private String aiServiceUrl;

    private final ProductRepository productRepository;
    private final OurCompanyRepository ourCompanyRepository;
    private final RestTemplate restTemplate; // 1. EKSİK: RestTemplate dependency injection için final alan eklendi.
    private final SalesOrderService salesOrderService;
    private final OrderItemDetailRepository orderItemDetailRepository;
    private final AuthUtil authUtil;

    // Constructor Injection (Autowired yerine tercih edilir)
    @Autowired
    public ProductService(ProductRepository productRepository, OurCompanyRepository ourCompanyRepository, RestTemplate restTemplate, SalesOrderService salesOrderService, OrderItemDetailRepository orderItemDetailRepository, AuthUtil authUtil) {
        this.productRepository = productRepository;
        this.ourCompanyRepository = ourCompanyRepository;
        this.restTemplate = restTemplate; // 2. EKSİK: RestTemplate burada enjekte ediliyor.
        this.salesOrderService = salesOrderService;
        this.orderItemDetailRepository = orderItemDetailRepository;
        this.authUtil = authUtil;
    }

    // CREATE / UPDATE
    public Product saveOrUpdateProduct(Product product) {
        if (product.getUnit() == null || product.getUnit().trim().isEmpty()) {
            product.setUnit("ADET");
        }
        return productRepository.save(product);
    }

    // READ: Tüm ürünleri listeleme (sadece mevcut kullanıcının şirketine ait olanları)
    public List<Product> findAllProducts() {
        Long companyId = authUtil.getCurrentCompanyId();
        if (companyId == null) {
            return List.of(); // Yetkisiz erişim
        }
        return productRepository.findAll().stream()
                .filter(p -> p.getCompany() != null && p.getCompany().getId().equals(companyId))
                .collect(Collectors.toList());
    }

    // READ: Tek ürünü getir
    public Product findProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ürün bulunamadı."));
    }

    // İŞ MANTIĞI: Brüt Kâr Analizi (Tez hedefi)
    public BigDecimal calculateGrossProfit(Long productId, Integer quantity) {
        Product product = findProductById(productId);

        // Brüt Kâr Hesaplama: (Satış Fiyatı - Alış Fiyatı) * Miktar
        BigDecimal profitPerUnit = product.getSalePrice().subtract(product.getPurchasePrice());
        return profitPerUnit.multiply(new BigDecimal(quantity));
    }

    // DELETE
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    /**
     * Ürün adını kullanarak alış/satış fiyatlarını oluşturur veya günceller.
     * Ürün yoksa mevcut kullanıcının şirketi altında yeni ürün oluşturur.
     */
    public Product upsertPriceByName(String name, BigDecimal purchasePrice, BigDecimal salePrice) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Ürün adı zorunludur.");
        }
        if (purchasePrice == null || salePrice == null) {
            throw new IllegalArgumentException("Alış ve satış fiyatları zorunludur.");
        }

        String normalized = name.trim();
        Product product = productRepository.findByName(normalized);
        
        // Ürün var ise, mevcut kullanıcının şirketine ait olup olmadığını kontrol et
        if (product != null) {
            Long currentCompanyId = authUtil.getCurrentCompanyId();
            if (currentCompanyId == null || product.getCompany() == null || !product.getCompany().getId().equals(currentCompanyId)) {
                throw new IllegalArgumentException("Bu ürüne erişim izniniz yok.");
            }
        } else {
            // Yeni ürün oluştur - mevcut kullanıcının şirketine ait olarak
            OurCompany currentCompany = authUtil.getCurrentUserCompany();
            if (currentCompany == null) {
                throw new IllegalArgumentException("Kullanıcının şirketi bulunamadı.");
            }
            
            product = new Product();
            product.setName(normalized);
            product.setCurrentStock(0);
            product.setCompany(currentCompany);
            product.setUnit("ADET");
        }

        product.setPurchasePrice(purchasePrice);
        product.setSalePrice(salePrice);
        if (product.getUnit() == null || product.getUnit().trim().isEmpty()) {
            product.setUnit("ADET");
        }
        Product saved = productRepository.save(product);

        // Siparişlerdeki ilgili ürün kalemlerinin fiyatını da yeni satış fiyatına güncelle
        propagatePriceToOrders(name, salePrice);

        return saved;
    }

    public void propagatePriceToOrders(String productName, BigDecimal salePrice) {
        salesOrderService.updateOrderItemPrices(productName, salePrice);
    }

    /**
     * Müşteri fotoğrafını Python AI mikroservisine gönderir ve parse edilmiş listeyi alır.
     */
    public List<ParsedItemDTO> sendImageToAI(MultipartFile imageFile) {

        // 1. HTTP Header'ları hazırla
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        // 2. Dosyayı taşımak için MultiValueMap hazırla
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();

        try {
            // 3. Dosyayı (byte dizisi) ve başlıklı Multipart olarak hazırla
            // IOException burada yakalanmalıdır.
            body.add("file", new ByteArrayResource(imageFile.getBytes()) {
                @Override
                public String getFilename() {
                    // Dosya adının korunması önemli
                    return imageFile.getOriginalFilename();
                }
            });
        } catch (IOException e) {
            // Dosya okunamazsa (IOException) bu hatayı yakalar ve runtime hatası olarak fırlatır
            throw new RuntimeException("Görüntü dosyası okunamadı.", e);
        }

        // 4. İsteği ve Header'ları birleştir
        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        // 5. İsteği Python Servisine Gönder (Python'daki /api/ai/analyze-image uç noktasına)
        String url = aiServiceUrl + "/api/ai/analyze-image";

        try {
            // RestTemplate kullanılarak POST isteği gönderilir ve yanıt AiResponse DTO'suna dönüştürülür
            ResponseEntity<AiResponse> response = restTemplate.postForEntity(
                    url,
                    requestEntity,
                    AiResponse.class
            );

            // 6. Başarılı yanıtı işle ve parse edilmiş listeyi döndür
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                // Varsayım: AiResponse sınıfı, içinde List<ParsedItemDTO> barındıran bir alan içeriyor.
                return response.getBody().getParsedItems();
            }
            // Başarısız ancak ulaşılabilir yanıt (örn. 400 Bad Request)
            throw new RuntimeException("AI Servisi başarısız yanıt döndürdü: " + response.getStatusCode());

        } catch (Exception e) {
            // İletişim hatası (Servis kapalı, ağ hatası vb.)
            throw new RuntimeException("AI Servisi ile iletişim kurulamadı.", e);
        }
    }

    /**
     * Metin verisini Python AI mikroservisine gönderir ve parse edilmiş listeyi alır.
     */
    public List<ParsedItemDTO> sendTextToAI(String jsonText) {
        // 1. HTTP Header'ları hazırla
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // 2. Request body'yi hazırla
        HttpEntity<String> requestEntity = new HttpEntity<>(jsonText, headers);

        // 3. İsteği Python Servisine Gönder (Python'daki /api/ai/analyze-text uç noktasına)
        String url = aiServiceUrl + "/api/ai/analyze-text";

        try {
            // RestTemplate kullanılarak POST isteği gönderilir ve yanıt AiResponse DTO'suna dönüştürülür
            ResponseEntity<AiResponse> response = restTemplate.postForEntity(
                    url,
                    requestEntity,
                    AiResponse.class
            );

            // 4. Başarılı yanıtı işle ve parse edilmiş listeyi döndür
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<ParsedItemDTO> items = response.getBody().getParsedItems();
                return items != null ? items : List.of();
            }
            // Başarısız ancak ulaşılabilir yanıt (örn. 400 Bad Request)
            throw new RuntimeException("AI Servisi başarısız yanıt döndürdü: " + response.getStatusCode());

        } catch (Exception e) {
            // İletişim hatası (Servis kapalı, ağ hatası vb.)
            throw new RuntimeException("AI Servisi ile iletişim kurulamadı.", e);
        }
    }

    /**
     * data/products.json içindeki katalog ürünlerini AI servisi üzerinden döndürür.
     */
    public List<String> getCatalogProducts() {
        String url = aiServiceUrl + "/api/ai/products";
        try {
            ResponseEntity<ProductCatalogResponse> response = restTemplate.getForEntity(url, ProductCatalogResponse.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<String> products = response.getBody().getProducts();
                return products != null ? products : List.of();
            }
            throw new RuntimeException("AI Servisi başarısız yanıt döndürdü: " + response.getStatusCode());
        } catch (Exception e) {
            throw new RuntimeException("AI Servisi katalog alınamadı.", e);
        }
    }

    /**
     * Sipariş kalemini (OrderItemDetail) güncellemek için method.
     * Birim, miktar, fiyat güncellemelerine izin verir.
     */
    public void updateOrderItem(Long orderId, Long itemId, Map<String, Object> updates) {
        OrderItemDetail item = orderItemDetailRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Sipariş kalemi bulunamadı."));
        
        if (item.getOrder() == null || !item.getOrder().getId().equals(orderId)) {
            throw new IllegalArgumentException("Sipariş kalemi bu siparişe ait değil.");
        }

        // Birim güncellemesi
        if (updates.containsKey("unit")) {
            Object unitObj = updates.get("unit");
            if (unitObj != null) {
                item.setUnit(unitObj.toString());
            }
        }

        // Miktar güncellemesi
        if (updates.containsKey("quantity")) {
            Object qtyObj = updates.get("quantity");
            if (qtyObj != null) {
                int qty = Integer.parseInt(qtyObj.toString());
                item.setQuantity(qty);
            }
        }

        // Fiyat güncellemesi
        if (updates.containsKey("unitPrice")) {
            Object priceObj = updates.get("unitPrice");
            if (priceObj != null) {
                BigDecimal price = new BigDecimal(priceObj.toString());
                item.setUnitPrice(price);
            }
        }

        orderItemDetailRepository.save(item);
    }
}