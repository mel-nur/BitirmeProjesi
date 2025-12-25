package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemResponse {
    private Long id;
    private String productName;
    private Integer quantity;
    private String unit;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;

    // Constructor without id for backward compatibility
    public OrderItemResponse(String productName, Integer quantity, String unit, BigDecimal unitPrice, BigDecimal lineTotal) {
        this.productName = productName;
        this.quantity = quantity;
        this.unit = unit;
        this.unitPrice = unitPrice;
        this.lineTotal = lineTotal;
    }
}
