package com.melikenur.bitirmeProjesi.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "order_item_details")
@Data
@NoArgsConstructor
@AllArgsConstructor
// Sipariş (SalesOrder) içindeki tekil ürün kalemlerinin detayları
public class OrderItemDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // Birincil anahtar
    private Long id;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    // Ait olduğu ana siparişe many-to-one ilişki
    private SalesOrder order;

    @Column(nullable = false)
    // AI tarafından ayıklanan ürün adı
    private String productName;

    @Column(nullable = false)
    // Ayıklanan miktar
    private Integer quantity;

    @Column
    // Ürün birimi (adet, kg vb.)
    private String unit;

    // Satış birim fiyatı
    private BigDecimal unitPrice;

    // AI doğruluk takibi için alan
    private Boolean isParsedCorrectly;

}