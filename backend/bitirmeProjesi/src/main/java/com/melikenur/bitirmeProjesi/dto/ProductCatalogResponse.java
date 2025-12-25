package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Collections;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductCatalogResponse {
    private List<String> products = Collections.emptyList();
    private int count;
}
