package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// Spring Boot Yönetim Servisi'ndeki bir DTO sınıfı (AI çıktısını temsil eder)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ParsedItemDTO {
    private String productName;
    private int quantity;
    private String unit;

    // Getter/Setter'lar...
    // Bu DTO, Python'dan gelen JSON yapısıyla eşleşmelidir.
}
