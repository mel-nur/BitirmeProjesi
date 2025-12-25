package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateOrderRequest {
    private String customerName;
    private String orderDate; // Format: YYYY-MM-DD
    private List<ParsedItemDTO> items;
    private List<String> imageFileNames; // İsteğe bağlı: Yüklenen görsellerin adları
}
