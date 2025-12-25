package com.melikenur.bitirmeProjesi.config;

import com.melikenur.bitirmeProjesi.entity.OurCompany;
import com.melikenur.bitirmeProjesi.repository.OurCompanyRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner seedDefaultCompany(OurCompanyRepository ourCompanyRepository) {
        return args -> {
            try {
                OurCompany existing = ourCompanyRepository.findByName("Demo Şirketi");
                if (existing == null) {
                    OurCompany company = new OurCompany();
                    company.setName("Demo Şirketi");
                    company.setTaxId("0000000000");
                    ourCompanyRepository.save(company);
                    System.out.println("[SEED] Varsayılan şirket oluşturuldu: Demo Şirketi");
                } else {
                    System.out.println("[SEED] Varsayılan şirket zaten mevcut: " + existing.getName());
                }
            } catch (Exception e) {
                System.out.println("[SEED] Varsayılan şirket oluşturulurken hata: " + e.getMessage());
            }
        };
    }
}
