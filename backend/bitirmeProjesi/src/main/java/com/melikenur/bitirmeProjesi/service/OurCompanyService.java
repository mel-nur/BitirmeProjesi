package com.melikenur.bitirmeProjesi.service;

import com.melikenur.bitirmeProjesi.entity.OurCompany;
import com.melikenur.bitirmeProjesi.repository.OurCompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class OurCompanyService {

    @Autowired
    private OurCompanyRepository ourCompanyRepository;

    // CREATE / UPDATE: Şirket bilgilerini kaydet/güncelle (CRUD)
    public OurCompany saveOrUpdateCompany(OurCompany company) {
        return ourCompanyRepository.save(company);
    }

    // READ: Şirket bilgilerini ID ile getir
    public OurCompany findCompanyById(Long id) {
        return ourCompanyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sistem Şirketi bulunamadı."));
    }
}
