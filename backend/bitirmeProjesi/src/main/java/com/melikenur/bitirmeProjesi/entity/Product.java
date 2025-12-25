package com.melikenur.bitirmeProjesi.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "product")
@Data
@NoArgsConstructor
@AllArgsConstructor
// Satılan ve tedarik edilen ürünler (Stok ve Kâr Analizi için kritik)
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // Birincil anahtar
    private Long id;

    @Column(nullable = false, unique = true)
    // Ürün Adı
    private String name;

    @Column(nullable = false)
    // Ürünün alış/maliyet fiyatı
    private BigDecimal purchasePrice;

    @Column(nullable = false)
    // Ürünün satış fiyatı
    private BigDecimal salePrice;

    @Column(nullable = false)
    // Mevcut stok miktarı
    private Integer currentStock;

    @Column
    // Ürün birimi (adet, kg vb.)
    private String unit;

    // Ürün, OurCompany'ye (sistem sahibine) aittir.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private OurCompany company;

}
