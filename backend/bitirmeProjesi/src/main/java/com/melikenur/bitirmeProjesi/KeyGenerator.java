package com.melikenur.bitirmeProjesi;
import java.security.SecureRandom;
import java.util.Base64;

public class KeyGenerator {
    public static void main(String[] args) {
        // 256 bit = 32 byte
        SecureRandom secureRandom = new SecureRandom();
        byte[] keyBytes = new byte[32]; 
        secureRandom.nextBytes(keyBytes);
        
        // Base64Url kodlaması ile anahtarı yazdır
        String secretKey = Base64.getUrlEncoder().withoutPadding().encodeToString(keyBytes);
        System.out.println("Yeni JWT Gizli Anahtarınız: " + secretKey);
    }
}