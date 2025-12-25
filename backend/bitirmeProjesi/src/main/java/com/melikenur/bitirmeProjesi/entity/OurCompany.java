package com.melikenur.bitirmeProjesi.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "our_company")
// Sistemi kullanan ve ürünleri satan ana şirket (sizin şirketiniz)
public class OurCompany {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // Birincil anahtar
    private Long id;

    @Column(nullable = false, unique = true)
    // Şirket Adı
    private String name;

    @Column(unique = true)
    // Vergi Kimlik Numarası (Fatura kesimi için)
    private String TaxId;

    // Nettefatura API Anahtarı
    private String invoiceApiKey;
}
