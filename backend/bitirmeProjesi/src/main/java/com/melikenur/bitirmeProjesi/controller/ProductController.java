package com.melikenur.bitirmeProjesi.controller;

import com.melikenur.bitirmeProjesi.entity.Product;
import com.melikenur.bitirmeProjesi.service.ProductService;
import com.melikenur.bitirmeProjesi.dto.ParsedItemDTO;
import com.melikenur.bitirmeProjesi.dto.PriceUpsertRequest;
import java.math.BigDecimal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // PUT Uç Noktası: Sipariş kalemini güncelle
    // Örn: PUT /api/v1/orders/1/items/5
    @PutMapping("/orders/{orderId}/items/{itemId}")
    public ResponseEntity<Object> updateOrderItem(
            @PathVariable Long orderId,
            @PathVariable Long itemId,
            @RequestBody Map<String, Object> updates) {
        try {
            productService.updateOrderItem(orderId, itemId, updates);
            return new ResponseEntity<>(Map.of("success", true), HttpStatus.OK);
        } catch (IllegalArgumentException ex) {
            return new ResponseEntity<>(Map.of("error", ex.getMessage()), HttpStatus.BAD_REQUEST);
        } catch (Exception ex) {
            return new ResponseEntity<>(Map.of("error", ex.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // GET Uç Noktası: Tüm ürünleri listeleme (Veri Listeleme)
    // Örn: GET /api/v1/products
    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        List<Product> products = productService.findAllProducts();
        return new ResponseEntity<>(products, HttpStatus.OK);
    }

    // POST Uç Noktası: Yeni ürün kaydı oluşturma (Veri Oluşturma)
    // Örn: POST /api/v1/products
    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        Product savedProduct = productService.saveOrUpdateProduct(product);
        return new ResponseEntity<>(savedProduct, HttpStatus.CREATED);
    }

    // PUT Uç Noktası: Ürün güncelleme
    // Örn: PUT /api/v1/products/1
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product) {
        try {
            Product existing = productService.findProductById(id);
            BigDecimal oldSalePrice = existing.getSalePrice();
            if (product.getName() != null) existing.setName(product.getName());
            if (product.getPurchasePrice() != null) existing.setPurchasePrice(product.getPurchasePrice());
            if (product.getSalePrice() != null) existing.setSalePrice(product.getSalePrice());
            if (product.getCurrentStock() != null) existing.setCurrentStock(product.getCurrentStock());
            if (product.getUnit() != null) existing.setUnit(product.getUnit());
            Product updated = productService.saveOrUpdateProduct(existing);

            // Eğer satış fiyatı değiştiyse mevcut sipariş kalemlerini yeni fiyata çek
            if (updated.getSalePrice() != null && (oldSalePrice == null || updated.getSalePrice().compareTo(oldSalePrice) != 0)) {
                productService.propagatePriceToOrders(updated.getName(), updated.getSalePrice());
            }
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    // GET Uç Noktası: Anlık Brüt Kâr Analizi (Tez hedefi olan Raporlama modülü için ilk adım)
    // Örn: GET /api/v1/products/profit?id=1&quantity=10
    @GetMapping("/profit")
    public ResponseEntity<String> calculateProfit(
            @RequestParam Long id,
            @RequestParam Integer quantity)
    {
        try {
            BigDecimal profit = productService.calculateGrossProfit(id, quantity);
            String response = String.format("Ürün ID %d için %d adet üzerinden Brüt Kâr: %s TL", id, quantity, profit.toString());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            // Ürün bulunamazsa 404 Not Found döndür
            return new ResponseEntity<>(e.getMessage(), HttpStatus.NOT_FOUND);
        }
    }

    // POST Uç Noktası: AI ile dosya ayrıştırma
    // Örn: POST /api/v1/products/analyze (multipart/form-data: file, customerId)
    @PostMapping("/analyze")
    public ResponseEntity<Object> analyzeOrderImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "customerId", required = false) Long customerId) {
        System.out.println("\n==========================================================");
        System.out.println("POST /api/v1/products/analyze ALINDI");
        System.out.println("File: " + (file != null ? file.getOriginalFilename() : "null"));
        System.out.println("CustomerId: " + customerId);
        System.out.println("==========================================================\n");
        try {
            if (file.isEmpty()) {
                return new ResponseEntity<>("Dosya seçilmediği.", HttpStatus.BAD_REQUEST);
            }
            List<ParsedItemDTO> items = productService.sendImageToAI(file);
            // Basit response wrapper
            class AnalyzeResponse {
                public List<ParsedItemDTO> parsedItems;
                public String status;
                public int totalItemsCount;
                AnalyzeResponse(List<ParsedItemDTO> items) {
                    this.parsedItems = items;
                    this.status = "success";
                    this.totalItemsCount = items.size();
                }
            }
            return new ResponseEntity<>(new AnalyzeResponse(items), HttpStatus.OK);
        } catch (Exception e) {
            class ErrorResponse {
                public String error;
                public String status;
                ErrorResponse(String msg) {
                    this.error = msg;
                    this.status = "error";
                }
            }
            return new ResponseEntity<>(
                    new ErrorResponse(e.getMessage()),
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // POST Uç Noktası: AI ile metin ayrıştırma
    // Örn: POST /api/v1/products/analyze-text (JSON: {"text": "...."})
    @PostMapping("/analyze-text")
    public ResponseEntity<Object> analyzeOrderText(@RequestBody String requestBody) {
        System.out.println("\n==========================================================");
        System.out.println("POST /api/v1/products/analyze-text ALINDI");
        System.out.println("Request Body: " + requestBody);
        System.out.println("==========================================================\n");
        try {
            List<ParsedItemDTO> items = productService.sendTextToAI(requestBody);
            // Basit response wrapper
            class AnalyzeResponse {
                public List<ParsedItemDTO> parsedItems;
                public String status;
                public int totalItemsCount;
                AnalyzeResponse(List<ParsedItemDTO> items) {
                    this.parsedItems = items;
                    this.status = "success";
                    this.totalItemsCount = items.size();
                }
            }
            return new ResponseEntity<>(new AnalyzeResponse(items), HttpStatus.OK);
        } catch (Exception e) {
            class ErrorResponse {
                public String error;
                public String status;
                ErrorResponse(String msg) {
                    this.error = msg;
                    this.status = "error";
                }
            }
            return new ResponseEntity<>(
                    new ErrorResponse(e.getMessage()),
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // Test endpoint: Simple GET to verify authentication works
    @GetMapping("/test-auth")
    public ResponseEntity<Object> testAuth() {
        class TestResponse {
            public String message = "Authentication works!";
            public String status = "success";
        }
        return new ResponseEntity<>(new TestResponse(), HttpStatus.OK);
    }

    // GET: data/products.json katalog listesi
    @GetMapping("/catalog")
    public ResponseEntity<List<String>> getCatalog() {
        List<String> products = productService.getCatalogProducts();
        return new ResponseEntity<>(products, HttpStatus.OK);
    }

    // POST: Katalogdan isimle fiyat girerek ürün oluştur/güncelle
    // Body: { name, purchasePrice, salePrice }
    @PostMapping("/upsert-by-name")
    public ResponseEntity<Object> upsertByName(@RequestBody PriceUpsertRequest req) {
        System.out.println("[UPSERT] Request: name=" + (req != null ? req.getName() : "null") + 
                   ", purchase=" + (req != null ? req.getPurchasePrice() : "null") + 
                   ", sale=" + (req != null ? req.getSalePrice() : "null"));
        try {
            if (req == null) {
                return new ResponseEntity<>(
                        Map.of("error", "Request body is null"), 
                        HttpStatus.BAD_REQUEST
                );
            }
            Product saved = productService.upsertPriceByName(
                    req.getName(),
                    req.getPurchasePrice(),
                    req.getSalePrice()
            );
            System.out.println("[UPSERT] Success: product ID=" + saved.getId());
            return new ResponseEntity<>(saved, HttpStatus.OK);
        } catch (IllegalArgumentException ex) {
            System.out.println("[UPSERT] IllegalArgumentException: " + ex.getMessage());
            return new ResponseEntity<>(
                    Map.of("error", ex.getMessage()), 
                    HttpStatus.BAD_REQUEST
            );
        } catch (Exception ex) {
            System.out.println("[UPSERT] Exception: " + ex.getMessage());
            ex.printStackTrace();
            return new ResponseEntity<>(
                    Map.of("error", ex.getMessage()), 
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
}
