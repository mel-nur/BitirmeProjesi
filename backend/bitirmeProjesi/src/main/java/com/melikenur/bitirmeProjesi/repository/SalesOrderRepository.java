package com.melikenur.bitirmeProjesi.repository;

import com.melikenur.bitirmeProjesi.entity.CustomerCompany;
import com.melikenur.bitirmeProjesi.entity.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
// Müşteri Şirketlerinden Gelen Satış Siparişleri için Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {

    // Custom Method 1: Belirli bir Müşteri Şirketinin tüm siparişlerini bulma.
    // Bu, "Bu şirket adı altında ürünlerin listelenmesini istiyorum" gereksinimini karşılar.
    List<SalesOrder> findByCustomerCompany(CustomerCompany customerCompany);

    // Custom Method 2: Belirli bir statüdeki (Örn: INVOICED veya PENDING_AI) siparişleri bulma.
    List<SalesOrder> findByStatus(String status);

    // Custom Method 3: Tüm siparişleri customer company ve items ile birlikte getir (N+1 problemi önlenir)
    @Query("SELECT DISTINCT o FROM SalesOrder o LEFT JOIN FETCH o.customerCompany LEFT JOIN FETCH o.items")
    List<SalesOrder> findAllWithCustomerAndItems();
}