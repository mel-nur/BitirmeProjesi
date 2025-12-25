package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SalesSummaryDTO {
    // Seçilen tarih aralığındaki toplam satılan ürün adedi (miktarların toplamı)
    private Long totalQuantity;
    // Toplam satış tutarı (miktar × satış fiyatı)
    private BigDecimal totalRevenue;
    // Toplam alış/maliyet tutarı (miktar × alış fiyatı)
    private BigDecimal totalCost;
    // Toplam kâr (toplam satış − toplam maliyet)
    private BigDecimal totalProfit;
}
