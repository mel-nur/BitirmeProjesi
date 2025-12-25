package com.melikenur.bitirmeProjesi.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "customer_company")
@Data
@NoArgsConstructor
@AllArgsConstructor
// Bizden (satıcıdan) ürün tedarik eden müşteri şirketler
public class CustomerCompany {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // Birincil anahtar
    private Long id;

    @Column(nullable = false, unique = true)
    // Müşteri Şirket Adı
    private String name;

    @Column(unique = true)
    // Müşterinin Vergi Kimlik Numarası
    private String taxId;


}
