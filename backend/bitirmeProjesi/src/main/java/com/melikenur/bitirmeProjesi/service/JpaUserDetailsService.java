package com.melikenur.bitirmeProjesi.service;

import com.melikenur.bitirmeProjesi.entity.User;
import com.melikenur.bitirmeProjesi.repository.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections; // Sadece tekil liste oluşturmak için tutuldu

@Service
public class JpaUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public JpaUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Spring Security bu metodu kullanarak kullanıcı adı ile veritabanından kullanıcıyı çeker
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        // 1. Kullanıcıyı bul
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Kullanıcı bulunamadı: " + username));

        // 2. Rolü ROLE_ formatına çevir
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole());

        // 3. UserDetails nesnesini oluştur ve yetkiyi tekil liste olarak ekle
        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(), // Şifre hashlenmiş olmalı!
                Collections.singletonList(authority) // Yetkiyi doğrudan, doğru formatta ekle
        );
    }
}