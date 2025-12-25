package com.melikenur.bitirmeProjesi.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;


@Entity
@Table(name = "sales_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
// Müşteri şirketten gelen tedarik (satış) talebini temsil eder.
// AI/OCR/NLP bu talebin detaylarını (items) oluşturur.
public class SalesOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // Birincil anahtar
    private Long id;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    // Talebi yapan müşteri şirkete many-to-one ilişki
    private CustomerCompany customerCompany;


    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    // Siparişin kalemleri (OrderItemDetail) ile one-to-many ilişki
    private List<OrderItemDetail> items;

    // Kaynak Tipi: PHOTO_OCR, TEXT_INPUT
    private String sourceType;

    @Lob
    // AI/OCR'a gönderilen ham metin/görüntü yolu
    private String rawContent;

    // Siparişin oluşturulma zamanı
    private LocalDateTime createdAt;

    // İşlem Durumu: PENDING_AI, READY_FOR_INVOICE, INVOICED
    private String status;
}
