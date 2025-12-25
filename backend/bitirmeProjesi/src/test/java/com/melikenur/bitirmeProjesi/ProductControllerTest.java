package com.melikenur.bitirmeProjesi;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.melikenur.bitirmeProjesi.controller.ProductController;
import com.melikenur.bitirmeProjesi.entity.Product;
import com.melikenur.bitirmeProjesi.service.ProductService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

// Gerekli Spring Security Test kütüphanelerini import ediyoruz
import org.springframework.security.test.context.support.WithMockUser;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import java.math.BigDecimal;
import java.util.Arrays;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Sadece Controller katmanını test etmek için kullanılır. Spring'in tamamını yüklemez.
@WebMvcTest(ProductController.class)
public class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProductService productService;

    @Test
    @WithMockUser(roles = {"ADMIN"}) // KRİTİK: Bu isteği ADMIN rolüyle gönder
    void shouldListAllProducts() throws Exception {
        // Simülasyon: Service çağrıldığında bir liste döndür.
        when(productService.findAllProducts()).thenReturn(Arrays.asList(new Product()));

        // HTTP GET isteği gönderme ve beklenen sonucu doğrulama
        mockMvc.perform(get("/api/v1/products"))
                .andExpect(status().isOk()) // Artık HTTP 200 OK bekleniyor
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));

        // Service metodunun çağrıldığını doğrulama
        verify(productService, times(1)).findAllProducts();
    }

    @Test
    @WithMockUser(roles = {"ADMIN"}) // KRİTİK: Bu isteği ADMIN rolüyle gönder
    void shouldCreateProduct() throws Exception {
        Product newProduct = new Product();
        newProduct.setName("Mandalina");

        // Simülasyon: Service çağrıldığında kaydedilen ürünü döndür.
        when(productService.saveOrUpdateProduct(any(Product.class))).thenReturn(newProduct);

        // HTTP POST isteği gönderme (CSRF token'ı eklenmiş durumda)
        mockMvc.perform(post("/api/v1/products")
                        .with(csrf()) // KRİTİK: CSRF korumasını aşmak için token ekler
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newProduct)))
                .andExpect(status().isCreated()) // Artık HTTP 201 Created bekleniyor
                .andExpect(jsonPath("$.name").value("Mandalina"));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"}) // KRİTİK: Bu isteği ADMIN rolüyle gönder
    void shouldCalculateProfitSuccessfully() throws Exception {
        // Simülasyon: Kâr hesaplandığında bir sonuç döndür.
        when(productService.calculateGrossProfit(1L, 10)).thenReturn(new BigDecimal("50.00"));

        // HTTP GET isteği gönderme
        mockMvc.perform(get("/api/v1/products/profit")
                        .param("id", "1")
                        .param("quantity", "10"))
                .andExpect(status().isOk()) // Artık HTTP 200 OK bekleniyor
                .andExpect(content().string(org.hamcrest.Matchers.containsString("Brüt Kâr: 50.00 TL")));
    }
}