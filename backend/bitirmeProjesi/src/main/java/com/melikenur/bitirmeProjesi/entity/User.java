package com.melikenur.bitirmeProjesi.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
// Sisteme giriş yapan tek kullanıcı (Şirket Sahibi/Siz)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // Birincil anahtar
    private Long id;

    @Column(nullable = false, unique = true)
    // Güvenli giriş için kullanıcı adı
    private String username;

    @Column(nullable = false)
    // Güvenli giriş için şifre
    private String password;

    @Column(unique = true, nullable = true)
    // Email adresi (kayıt sırasında opsiyonel)
    private String email;

    // Tek kullanıcı olduğu için varsayılan rol
    private String role="ADMIN";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    // Hangi şirketin verilerine erişildiğini gösterir
    private OurCompany company;
}
