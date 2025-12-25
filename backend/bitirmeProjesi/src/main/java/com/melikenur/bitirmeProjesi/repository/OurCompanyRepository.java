package com.melikenur.bitirmeProjesi.repository;

import com.melikenur.bitirmeProjesi.entity.OurCompany;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
// OurCompany Entity'si için Repository
public interface OurCompanyRepository extends JpaRepository<OurCompany, Long> {
    // JpaRepository<[Entity Adı], [ID Tipi]> temel CRUD metotlarını otomatik sağlar.

    // Custom method: Şirket adıyla arama yapma
    OurCompany findByName(String name);
}
