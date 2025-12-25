package com.melikenur.bitirmeProjesi;

import com.melikenur.bitirmeProjesi.entity.OurCompany;
import com.melikenur.bitirmeProjesi.entity.Product;
import com.melikenur.bitirmeProjesi.repository.ProductRepository;
import com.melikenur.bitirmeProjesi.service.ProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

// MockitoExtension, test ortamını hazırlar.
@ExtendWith(MockitoExtension.class)
public class ProductServiceTest {

    // ProductRepository'yi simüle et (Veritabanı bağlantısı yok)
    @Mock
    private ProductRepository productRepository;

    // Test ettiğimiz sınıf. Mock'ları buraya enjekte et.
    @InjectMocks
    private ProductService productService;

    private Product testProduct;

    @BeforeEach
    void setUp() {
        OurCompany company = new OurCompany();
        company.setId(1L);

        testProduct = new Product();
        testProduct.setId(10L);
        testProduct.setPurchasePrice(new BigDecimal("10.00")); // Alış Fiyatı
        testProduct.setSalePrice(new BigDecimal("15.00"));    // Satış Fiyatı
        testProduct.setCompany(company);
    }

    @Test
    void shouldCalculateGrossProfitCorrectly() {
        // Senaryo: (Satış 15.00 - Alış 10.00) * Miktar 5 = 25.00 Kâr

        // Simülasyon: Repository'ye çağrı yapıldığında ürünümüzü döndür.
        when(productRepository.findById(10L)).thenReturn(Optional.of(testProduct));

        // Metodu Çalıştırma
        BigDecimal grossProfit = productService.calculateGrossProfit(10L, 5);

        // Doğrulama
        assertThat(grossProfit).isEqualByComparingTo(new BigDecimal("25.00"));
    }

    @Test
    void shouldThrowExceptionWhenProductNotFound() {
        // Simülasyon: Repository'ye çağrı yapıldığında ürün bulunamadığını (empty) döndür.
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        // Doğrulama: findProductById metodu RuntimeException fırlatmalı.
        assertThrows(RuntimeException.class, () -> {
            productService.calculateGrossProfit(99L, 5);
        }, "Ürün bulunamadı. hatası bekleniyordu.");
    }
}