package com.melikenur.bitirmeProjesi.repository;

import com.melikenur.bitirmeProjesi.entity.CustomerCompany;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
// Müşteri Şirketleri için Repository
public interface CustomerCompanyRepository extends JpaRepository<CustomerCompany, Long> {

    // Custom method: Vergi numarasıyla müşteri arama
    CustomerCompany findByTaxId(String taxId);

    Optional<CustomerCompany> findByName(String name);
}
