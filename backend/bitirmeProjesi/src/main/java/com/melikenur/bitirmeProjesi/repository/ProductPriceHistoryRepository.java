package com.melikenur.bitirmeProjesi.repository;

import com.melikenur.bitirmeProjesi.entity.Product;
import com.melikenur.bitirmeProjesi.entity.ProductPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface ProductPriceHistoryRepository extends JpaRepository<ProductPriceHistory, Long> {
    Optional<ProductPriceHistory> findTopByProductAndEffectiveDateLessThanEqualOrderByEffectiveDateDesc(Product product, LocalDate date);
}
