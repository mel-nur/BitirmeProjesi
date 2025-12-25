package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PriceUpsertRequest {
    private String name;
    private BigDecimal purchasePrice;
    private BigDecimal salePrice;
}
