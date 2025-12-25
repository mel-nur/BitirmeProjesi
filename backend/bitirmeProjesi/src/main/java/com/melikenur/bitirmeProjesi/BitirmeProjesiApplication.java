package com.melikenur.bitirmeProjesi;

import com.melikenur.bitirmeProjesi.entity.OurCompany;
import com.melikenur.bitirmeProjesi.entity.User;
import com.melikenur.bitirmeProjesi.entity.CustomerCompany;
import com.melikenur.bitirmeProjesi.repository.OurCompanyRepository;
import com.melikenur.bitirmeProjesi.repository.UserRepository;
import com.melikenur.bitirmeProjesi.repository.CustomerCompanyRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Ana uygulama sınıfı - Spring Boot uygulamasının başlangıç noktası
 * 
 * Bu sınıf şu görevleri yerine getirir:
 * - Spring Boot uygulamasını başlatır
 * - Uygulama ilk çalıştırıldığında gerekli test verilerini oluşturur (CommandLineRunner)
 * - Component scan ile tüm Spring bileşenlerini otomatik olarak yükler
 * 
 * @author Melike Nur
 * @version 1.0
 * @since 2025
 */
@SpringBootApplication
public class BitirmeProjesiApplication {

	/**
	 * Uygulamanın main metodu - Spring Boot container'ını başlatır
	 * 
	 * @param args Komut satırı parametreleri
	 */
	public static void main(String[] args) {
		SpringApplication.run(BitirmeProjesiApplication.class, args);
	}

	/**
	 * Uygulama başlatıldığında otomatik olarak çalışan veri başlatma metodu
	 * 
	 * Bu metot idempotent (tekrar çalıştırılabilir) şekilde tasarlanmıştır:
	 * - Test şirketi oluşturur (yoksa)
	 * - Test kullanıcısı oluşturur (yoksa)  
	 * - Demo müşteri şirketi oluşturur (yoksa)
	 * 
	 * @param userRepository Kullanıcı veritabanı işlemleri için repository
	 * @param companyRepository Şirket veritabanı işlemleri için repository
	 * @param customerCompanyRepository Müşteri şirketi veritabanı işlemleri için repository
	 * @param passwordEncoder Şifre hashleme için encoder
	 * @return CommandLineRunner Spring Boot başlangıcında çalışacak lambda fonksiyonu
	 */
	@Bean
	public CommandLineRunner initializeData(UserRepository userRepository, OurCompanyRepository companyRepository, CustomerCompanyRepository customerCompanyRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			// 1. OurCompany kaydını bul veya oluştur
			OurCompany company = companyRepository.findByName("Melike Test Company");
			if (company == null) {
				company = new OurCompany();
				company.setName("Melike Test Company");
				company.setTaxId("0000000001");
				company.setInvoiceApiKey("test-key-123");
				company = companyRepository.save(company);
			}

			// 2. Test kullanıcısını idempotent şekilde ekle
			if (userRepository.findByUsername("testadmin").isEmpty()) {
				User admin = new User();
				admin.setUsername("testadmin");
				admin.setPassword(passwordEncoder.encode("12345")); // şifre hashleniyor
				admin.setRole("ADMIN");
				admin.setCompany(company);
				userRepository.save(admin);
				System.out.println("TEST KULLANICISI EKLENDİ: testadmin / 12345");
			} else {
				System.out.println("TEST KULLANICISI ZATEN VAR: testadmin");
			}

			// 3. Örnek müşteri şirket ekle (idempotent)
			if (customerCompanyRepository.findByName("Demo Müşteri").isEmpty()) {
				CustomerCompany demo = new CustomerCompany();
				demo.setName("Demo Müşteri");
				demo.setTaxId("9999999999");
				customerCompanyRepository.save(demo);
				System.out.println("ÖRNEK MÜŞTERİ EKLENDİ: Demo Müşteri / 9999999999");
			} else {
				System.out.println("ÖRNEK MÜŞTERİ ZATEN VAR: Demo Müşteri");
			}
		};
	}
}
