package com.melikenur.bitirmeProjesi.repository;

import com.melikenur.bitirmeProjesi.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
// Ürün (Stok) Yönetimi için Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Custom method: İsme göre ürün arama
    Product findByName(String name);

    // Case-insensitive arama, fiyat eşleştirmesi için kullanılır
    Optional<Product> findByNameIgnoreCase(String name);
}
