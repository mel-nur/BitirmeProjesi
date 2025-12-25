package com.melikenur.bitirmeProjesi.service;

import com.melikenur.bitirmeProjesi.dto.CompanyOrdersDTO;
import com.melikenur.bitirmeProjesi.dto.CompanyTotalDTO;
import com.melikenur.bitirmeProjesi.dto.OrderItemResponse;
import com.melikenur.bitirmeProjesi.dto.ParsedItemDTO;
import com.melikenur.bitirmeProjesi.dto.ProductTotalDTO;
import com.melikenur.bitirmeProjesi.dto.SalesOrderResponse;
import com.melikenur.bitirmeProjesi.dto.SalesSummaryDTO;
import com.melikenur.bitirmeProjesi.entity.CustomerCompany;
import com.melikenur.bitirmeProjesi.entity.OrderItemDetail;
import com.melikenur.bitirmeProjesi.entity.SalesOrder;
import com.melikenur.bitirmeProjesi.entity.Product;
import com.melikenur.bitirmeProjesi.repository.CustomerCompanyRepository;
import com.melikenur.bitirmeProjesi.repository.OrderItemDetailRepository;
import com.melikenur.bitirmeProjesi.repository.SalesOrderRepository;
import com.melikenur.bitirmeProjesi.repository.ProductRepository;
import com.melikenur.bitirmeProjesi.util.AuthUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Locale;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final CustomerCompanyRepository customerCompanyRepository;
    private final OrderItemDetailRepository orderItemDetailRepository;
    private final ProductRepository productRepository;
    private final AuthUtil authUtil;

    public SalesOrderService(SalesOrderRepository salesOrderRepository,
                             CustomerCompanyRepository customerCompanyRepository,
                             OrderItemDetailRepository orderItemDetailRepository,
                             ProductRepository productRepository,
                             AuthUtil authUtil) {
        this.salesOrderRepository = salesOrderRepository;
        this.customerCompanyRepository = customerCompanyRepository;
        this.orderItemDetailRepository = orderItemDetailRepository;
        this.productRepository = productRepository;
        this.authUtil = authUtil;
    }

    public SalesOrder createOrder(String customerName, String orderDate, List<ParsedItemDTO> items, List<String> imageFileNames) {
        if (customerName == null || customerName.trim().isEmpty()) {
            throw new IllegalArgumentException("Müşteri şirket adı gereklidir.");
        }
        CustomerCompany customer = customerCompanyRepository.findByName(customerName).orElse(null);
        if (customer == null) {
            customer = new CustomerCompany();
            customer.setName(customerName.trim());
            customer = customerCompanyRepository.save(customer);
        }

        SalesOrder order = new SalesOrder();
        order.setCustomerCompany(customer);
        
        // Sipariş tarih ve saatini ayarla
        if (orderDate != null && !orderDate.isEmpty()) {
            try {
                // Frontend'den gelen format: YYYY-MM-DDTHH:mm
                LocalDateTime dateTime = LocalDateTime.parse(orderDate);
                order.setCreatedAt(dateTime);
            } catch (Exception e1) {
                try {
                    // Eski format (sadece tarih): YYYY-MM-DD
                    LocalDateTime dateTime = LocalDate.parse(orderDate).atStartOfDay();
                    order.setCreatedAt(dateTime);
                } catch (Exception e2) {
                    // Tarih parse edilemezse, şu anki zamanı kullan
                    order.setCreatedAt(LocalDateTime.now());
                }
            }
        } else {
            order.setCreatedAt(LocalDateTime.now());
        }
        
        order.setStatus("READY_FOR_INVOICE");
        order.setSourceType("PHOTO_OCR");
        if (imageFileNames != null && !imageFileNames.isEmpty()) {
            order.setRawContent(String.join(",", imageFileNames));
        }
        order = salesOrderRepository.save(order);

        Map<String, BigDecimal> priceMap = loadProductPriceMap();
        if (items != null) {
            for (ParsedItemDTO dto : items) {
                OrderItemDetail detail = new OrderItemDetail();
                detail.setOrder(order);
                detail.setProductName(dto.getProductName());
                detail.setQuantity(dto.getQuantity());
                detail.setUnit(dto.getUnit() != null ? dto.getUnit() : "ADET");
                // Fiyatlandırma tablosundaki satış fiyatı ile eşleştir
                detail.setUnitPrice(resolveUnitPrice(dto.getProductName(), null, priceMap));
                orderItemDetailRepository.save(detail);
            }
        }
        return order;
    }

    @Transactional(readOnly = true)
    public List<CompanyOrdersDTO> getOrdersGroupedByCompany() {
        // Tüm siparişleri customer ve items ile birlikte al (N+1 problem önlendi)
        List<SalesOrder> all = salesOrderRepository.findAllWithCustomerAndItems().stream()
                .filter(order -> order.getCustomerCompany() != null)
                .filter(order -> order.getItems() != null && !order.getItems().isEmpty())
                .collect(Collectors.toList());

        Map<String, BigDecimal> priceMap = loadProductPriceMap();

        // Müşteri şirketine göre grupla
        Map<String, List<SalesOrder>> grouped = all.stream()
                .collect(Collectors.groupingBy(o -> o.getCustomerCompany().getName()));

        List<CompanyOrdersDTO> result = new ArrayList<>();
        for (Map.Entry<String, List<SalesOrder>> entry : grouped.entrySet()) {
            String companyName = entry.getKey();
            List<SalesOrderResponse> orders = entry.getValue().stream()
                    .sorted(Comparator.comparing(SalesOrder::getCreatedAt).reversed())
                    .map(order -> toResponse(order, priceMap))
                    .collect(Collectors.toList());
            result.add(new CompanyOrdersDTO(companyName, orders));
        }
        // Sirala: A-Z şirket adına göre
        result.sort(Comparator.comparing(CompanyOrdersDTO::getCompanyName));
        return result;
    }

    private SalesOrderResponse toResponse(SalesOrder order, Map<String, BigDecimal> priceMap) {
        List<OrderItemResponse> items = new ArrayList<>();
        BigDecimal orderTotal = BigDecimal.ZERO;

        if (order.getItems() != null) {
            for (OrderItemDetail detail : order.getItems()) {
                int qty = detail.getQuantity() != null ? detail.getQuantity() : 0;
                BigDecimal unitPrice = resolveUnitPrice(detail.getProductName(), detail.getUnitPrice(), priceMap);
                BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(qty));
                OrderItemResponse response = new OrderItemResponse(detail.getId(), detail.getProductName(), detail.getQuantity(), detail.getUnit(), unitPrice, lineTotal);
                items.add(response);
                orderTotal = orderTotal.add(lineTotal);
            }
        }

        return new SalesOrderResponse(
                order.getId(),
                order.getCustomerCompany().getName(),
                order.getCreatedAt(),
                order.getStatus(),
                orderTotal,
                items
        );
    }

    /**
     * Ürün fiyatı güncellendiğinde tüm sipariş kalemlerindeki birim fiyatı yeni değere çeker.
     */
    @Transactional
    public void updateOrderItemPrices(String productName, BigDecimal newSalePrice) {
        if (productName == null || productName.trim().isEmpty()) {
            return;
        }
        if (newSalePrice == null || newSalePrice.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }

        String normalized = normalizeName(productName);
        List<SalesOrder> allOrders = salesOrderRepository.findAll();

        for (SalesOrder order : allOrders) {
            if (order.getItems() == null) {
                continue;
            }
            for (OrderItemDetail item : order.getItems()) {
                String itemName = normalizeName(item.getProductName());
                if (itemName.equals(normalized)) {
                    item.setUnitPrice(newSalePrice);
                    orderItemDetailRepository.save(item);
                }
            }
        }
    }

    @Transactional(readOnly = true)
    public List<ProductTotalDTO> getProductTotalsByDateRange(String startDateStr, String endDateStr) {
        LocalDateTime startDate;
        LocalDateTime endDate;
        
        try {
            startDate = LocalDate.parse(startDateStr).atStartOfDay();
            endDate = LocalDate.parse(endDateStr).atTime(23, 59, 59);
        } catch (Exception e) {
            throw new IllegalArgumentException("Geçersiz tarih formatı. YYYY-MM-DD formatında olmalıdır.");
        }

        Long currentCompanyId = authUtil.getCurrentCompanyId();
        if (currentCompanyId == null) {
            return new ArrayList<>();
        }

        // Mevcut kullanıcının şirketine ait ürünlerin adlarını bul
        List<String> currentUserProductNames = productRepository.findAll().stream()
                .filter(p -> p.getCompany() != null && p.getCompany().getId().equals(currentCompanyId))
                .map(Product::getName)
                .collect(Collectors.toList());

        Map<String, BigDecimal> priceMap = loadProductPriceMap();
        // Tarih aralığındaki tüm siparişleri çek ve mevcut kullanıcının ürünlerini filtrele
        List<SalesOrder> orders = salesOrderRepository.findAll().stream()
                .filter(order -> {
                    LocalDateTime createdAt = order.getCreatedAt();
                    return !createdAt.isBefore(startDate) && !createdAt.isAfter(endDate);
                })
                .filter(order -> {
                    if (order.getItems() == null || order.getItems().isEmpty()) {
                        return false;
                    }
                    return order.getItems().stream()
                            .anyMatch(item -> currentUserProductNames.contains(item.getProductName()));
                })
                .collect(Collectors.toList());

        // Ürün bazında toplamları hesapla (miktar ve tutar)
        Map<String, ProductSummary> productTotals = orders.stream()
            .flatMap(order -> order.getItems() == null ? Stream.<OrderItemDetail>empty() : order.getItems().stream())
                .filter(item -> currentUserProductNames.contains(item.getProductName()))
                .collect(Collectors.groupingBy(
                        OrderItemDetail::getProductName,
                        Collectors.collectingAndThen(
                                Collectors.toList(),
                                items -> {
                                    long totalQty = items.stream()
                                            .mapToLong(item -> item.getQuantity() != null ? item.getQuantity() : 0L)
                                            .sum();
                                    BigDecimal totalAmt = items.stream()
                                            .map(item -> {
                                                BigDecimal qty = BigDecimal.valueOf(item.getQuantity() != null ? item.getQuantity() : 0);
                            BigDecimal price = resolveUnitPrice(item.getProductName(), item.getUnitPrice(), priceMap);
                                                return qty.multiply(price);
                                            })
                                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                                    return new ProductSummary(totalQty, totalAmt);
                                }
                        )
                ));

        // DTO'ya dönüştür ve ürün adına göre sırala
        return productTotals.entrySet().stream()
                .map(entry -> new ProductTotalDTO(
                        entry.getKey(),
                        entry.getValue().totalQuantity,
                        entry.getValue().totalAmount
                ))
                .sorted(Comparator.comparing(ProductTotalDTO::getProductName))
                .collect(Collectors.toList());
    }

    // Helper class for product summary
    private static class ProductSummary {
        final long totalQuantity;
        final BigDecimal totalAmount;
        
        ProductSummary(long totalQuantity, BigDecimal totalAmount) {
            this.totalQuantity = totalQuantity;
            this.totalAmount = totalAmount;
        }
    }

    @Transactional(readOnly = true)
    public List<CompanyTotalDTO> getCompanyTotalsByDateRange(String startDateStr, String endDateStr) {
        LocalDateTime startDate;
        LocalDateTime endDate;
        
        try {
            startDate = LocalDate.parse(startDateStr).atStartOfDay();
            endDate = LocalDate.parse(endDateStr).atTime(23, 59, 59);
        } catch (Exception e) {
            throw new IllegalArgumentException("Geçersiz tarih formatı. YYYY-MM-DD formatında olmalıdır.");
        }

        Long currentCompanyId = authUtil.getCurrentCompanyId();
        if (currentCompanyId == null) {
            return new ArrayList<>();
        }

        // Mevcut kullanıcının şirketine ait ürünlerin adlarını bul
        List<String> currentUserProductNames = productRepository.findAll().stream()
                .filter(p -> p.getCompany() != null && p.getCompany().getId().equals(currentCompanyId))
                .map(Product::getName)
                .collect(Collectors.toList());

        Map<String, BigDecimal> priceMap = loadProductPriceMap();
        // Tarih aralığındaki tüm siparişleri çek ve mevcut kullanıcının ürünlerini filtrele
        List<SalesOrder> orders = salesOrderRepository.findAll().stream()
                .filter(order -> {
                    LocalDateTime createdAt = order.getCreatedAt();
                    return !createdAt.isBefore(startDate) && !createdAt.isAfter(endDate);
                })
                .filter(order -> {
                    if (order.getItems() == null || order.getItems().isEmpty()) {
                        return false;
                    }
                    return order.getItems().stream()
                            .anyMatch(item -> currentUserProductNames.contains(item.getProductName()));
                })
                .collect(Collectors.toList());

        // Şirket bazında grupla ve toplamları hesapla
        Map<String, CompanySummary> companyTotals = orders.stream()
                .collect(Collectors.groupingBy(
                        order -> order.getCustomerCompany().getName(),
                        Collectors.collectingAndThen(
                                Collectors.toList(),
                                orderList -> {
                                    int orderCount = orderList.size();
                                    BigDecimal totalAmt = orderList.stream()
                                            .flatMap(order -> order.getItems() == null ? Stream.<OrderItemDetail>empty() : order.getItems().stream())
                                            .filter(item -> currentUserProductNames.contains(item.getProductName()))
                                            .map(item -> {
                                                BigDecimal qty = BigDecimal.valueOf(item.getQuantity() != null ? item.getQuantity() : 0);
                                                BigDecimal price = resolveUnitPrice(item.getProductName(), item.getUnitPrice(), priceMap);
                                                return qty.multiply(price);
                                            })
                                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                                    return new CompanySummary(orderCount, totalAmt);
                                }
                        )
                ));

        // DTO'ya dönüştür ve şirket adına göre sırala
        return companyTotals.entrySet().stream()
                .map(entry -> new CompanyTotalDTO(
                        entry.getKey(),
                        entry.getValue().orderCount,
                        entry.getValue().totalAmount
                ))
                .sorted(Comparator.comparing(CompanyTotalDTO::getCompanyName))
                .collect(Collectors.toList());
    }

    // Helper class for company summary
    private static class CompanySummary {
        final int orderCount;
        final BigDecimal totalAmount;
        
        CompanySummary(int orderCount, BigDecimal totalAmount) {
            this.orderCount = orderCount;
            this.totalAmount = totalAmount;
        }
    }

    private Map<String, BigDecimal> loadProductPriceMap() {
        Map<String, BigDecimal> map = new HashMap<>();
        productRepository.findAll().stream()
                .filter(p -> p.getName() != null && p.getSalePrice() != null)
                .forEach(p -> {
                    String keyUpper = normalizeName(p.getName());
                    String keyAscii = normalizeAsciiName(p.getName());
                    map.putIfAbsent(keyUpper, p.getSalePrice());
                    map.putIfAbsent(keyAscii, p.getSalePrice());
                });
        return map;
    }

    // Alış fiyatları için harita
    private Map<String, BigDecimal> loadProductCostMap() {
        Map<String, BigDecimal> map = new HashMap<>();
        productRepository.findAll().stream()
                .filter(p -> p.getName() != null && p.getPurchasePrice() != null)
                .forEach(p -> {
                    String keyUpper = normalizeName(p.getName());
                    String keyAscii = normalizeAsciiName(p.getName());
                    map.putIfAbsent(keyUpper, p.getPurchasePrice());
                    map.putIfAbsent(keyAscii, p.getPurchasePrice());
                });
        return map;
    }

    private BigDecimal resolveUnitPrice(String productName, BigDecimal existingUnitPrice, Map<String, BigDecimal> priceMap) {
        if (existingUnitPrice != null && existingUnitPrice.compareTo(BigDecimal.ZERO) > 0) {
            return existingUnitPrice;
        }

        if (productName == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal resolvedPrice = productRepository.findByNameIgnoreCase(productName.trim())
                .map(product -> {
                    if (product.getSalePrice() != null && product.getSalePrice().compareTo(BigDecimal.ZERO) > 0) {
                        return product.getSalePrice();
                    }
                    return null;
                })
                .orElse(null);

        if (resolvedPrice != null) {
            return resolvedPrice;
        }

        String keyUpper = normalizeName(productName);
        String keyAscii = normalizeAsciiName(productName);
        BigDecimal priceFromMap = priceMap.get(keyUpper);
        if (priceFromMap == null) {
            priceFromMap = priceMap.get(keyAscii);
        }
        if (priceFromMap != null && priceFromMap.compareTo(BigDecimal.ZERO) > 0) {
            return priceFromMap;
        }

        return BigDecimal.ZERO;
    }

    // Ürünün alış (maliyet) fiyatını çözümler
    private BigDecimal resolvePurchasePrice(String productName, Map<String, BigDecimal> costMap) {
        if (productName == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal resolved = productRepository.findByNameIgnoreCase(productName.trim())
                .map(p -> {
                    if (p.getPurchasePrice() != null && p.getPurchasePrice().compareTo(BigDecimal.ZERO) > 0) {
                        return p.getPurchasePrice();
                    }
                    return null;
                })
                .orElse(null);

        if (resolved != null) {
            return resolved;
        }
        String keyUpper = normalizeName(productName);
        String keyAscii = normalizeAsciiName(productName);
        BigDecimal fromMap = costMap.get(keyUpper);
        if (fromMap == null) {
            fromMap = costMap.get(keyAscii);
        }
        if (fromMap != null && fromMap.compareTo(BigDecimal.ZERO) > 0) {
            return fromMap;
        }
        return BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public SalesSummaryDTO getSalesSummaryByDateRange(String startDateStr, String endDateStr) {
        LocalDateTime startDate;
        LocalDateTime endDate;

        try {
            startDate = LocalDate.parse(startDateStr).atStartOfDay();
            endDate = LocalDate.parse(endDateStr).atTime(23, 59, 59);
        } catch (Exception e) {
            throw new IllegalArgumentException("Geçersiz tarih formatı. YYYY-MM-DD formatında olmalıdır.");
        }

        Long currentCompanyId = authUtil.getCurrentCompanyId();
        if (currentCompanyId == null) {
            return new SalesSummaryDTO(0L, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);
        }

        // Mevcut kullanıcının şirketine ait ürünlerin adları
        List<String> currentUserProductNames = productRepository.findAll().stream()
                .filter(p -> p.getCompany() != null && p.getCompany().getId().equals(currentCompanyId))
                .map(Product::getName)
                .collect(Collectors.toList());

        Map<String, BigDecimal> salePriceMap = loadProductPriceMap();
        Map<String, BigDecimal> costMap = loadProductCostMap();

        // Tarih aralığındaki siparişler
        List<SalesOrder> orders = salesOrderRepository.findAll().stream()
                .filter(order -> {
                    LocalDateTime createdAt = order.getCreatedAt();
                    return !createdAt.isBefore(startDate) && !createdAt.isAfter(endDate);
                })
                .collect(Collectors.toList());

        long totalQty = 0L;
        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal totalCost = BigDecimal.ZERO;

        for (SalesOrder order : orders) {
            if (order.getItems() == null) continue;
            for (OrderItemDetail item : order.getItems()) {
                if (!currentUserProductNames.contains(item.getProductName())) continue;
                int qty = item.getQuantity() != null ? item.getQuantity() : 0;
                totalQty += qty;
                BigDecimal salePrice = resolveUnitPrice(item.getProductName(), item.getUnitPrice(), salePriceMap);
                BigDecimal purchasePrice = resolvePurchasePrice(item.getProductName(), costMap);
                BigDecimal qtyBD = BigDecimal.valueOf(qty);
                totalRevenue = totalRevenue.add(qtyBD.multiply(salePrice));
                totalCost = totalCost.add(qtyBD.multiply(purchasePrice));
            }
        }

        BigDecimal profit = totalRevenue.subtract(totalCost);
        return new SalesSummaryDTO(totalQty, totalRevenue, totalCost, profit);
    }

    private String normalizeName(String name) {
        String trimmed = name == null ? "" : name.trim();
        String collapsed = trimmed.replaceAll("\\s+", " ");
        return collapsed.toUpperCase(Locale.ROOT);
    }

    private String normalizeAsciiName(String name) {
        String upper = normalizeName(name);
        return Normalizer.normalize(upper, Normalizer.Form.NFD)
                .replaceAll("[^\\p{ASCII}]", "");
    }
}
