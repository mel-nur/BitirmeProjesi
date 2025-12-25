package com.melikenur.bitirmeProjesi.repository;

import com.melikenur.bitirmeProjesi.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Custom Method: Spring Security'nin kullanıcıyı bulması için kritik.
    // Kullanıcı adıyla arama yapma
    Optional<User> findByUsername(String username);

    // Kullanıcı adı zaten varsa kontrol et
    boolean existsByUsername(String username);

    // Email zaten varsa kontrol et
    boolean existsByEmail(String email);
}
