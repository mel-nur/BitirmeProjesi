package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductTotalDTO {
    private String productName;
    private Long totalQuantity;
    private BigDecimal totalAmount; // Miktar × Satış Fiyatı toplamı
}
