package com.melikenur.bitirmeProjesi.repository;

import com.melikenur.bitirmeProjesi.entity.OrderItemDetail;
import com.melikenur.bitirmeProjesi.entity.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
// Sipariş Kalemlerinin Detayları için Repository
public interface OrderItemDetailRepository extends JpaRepository<OrderItemDetail, Long> {

    // Custom Method 1: Belirli bir SalesOrder'a ait tüm kalem detaylarını bulma.
    List<OrderItemDetail> findByOrder(SalesOrder order);

    // Custom Method 2: AI'ın doğru ayrıştırıp ayrıştırmadığına göre kalemleri filtreleme (Doğruluk oranı takibi için).
    List<OrderItemDetail> findByIsParsedCorrectly(Boolean isParsedCorrectly);
}