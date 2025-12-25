package com.melikenur.bitirmeProjesi.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration // Spring'e bu sınıfın konfigürasyon içerdiğini söyler
public class AppConfig {

    /**
     * Python AI Servisi ve Nettefatura gibi dış API'lere
     * HTTP istekleri göndermek için RestTemplate nesnesini Bean olarak tanımlar.
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}