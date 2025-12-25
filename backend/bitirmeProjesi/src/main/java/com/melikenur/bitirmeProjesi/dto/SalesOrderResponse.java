package com.melikenur.bitirmeProjesi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SalesOrderResponse {
    private Long id;
    private String customerName;
    private LocalDateTime createdAt;
    private String status;
    private BigDecimal orderTotal;
    private List<OrderItemResponse> items;
}
