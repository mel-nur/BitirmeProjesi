package com.melikenur.bitirmeProjesi.util;

import com.melikenur.bitirmeProjesi.entity.User;
import com.melikenur.bitirmeProjesi.entity.OurCompany;
import com.melikenur.bitirmeProjesi.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Kimlik doğrulama ve yetkilendirme yardımcı sınıfı.
 * Mevcut kullanıcıyı ve şirketini almak için kullanılır.
 */
@Component
public class AuthUtil {

    private final UserRepository userRepository;

    public AuthUtil(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Mevcut authentication context'ten username'i alır.
     */
    public String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return auth.getName();
        }
        return null;
    }

    /**
     * Mevcut kullanıcının User nesnesini alır.
     */
    public User getCurrentUser() {
        String username = getCurrentUsername();
        if (username == null) {
            return null;
        }
        return userRepository.findByUsername(username).orElse(null);
    }

    /**
     * Mevcut kullanıcının OurCompany (şirket) nesnesini alır.
     */
    public OurCompany getCurrentUserCompany() {
        User user = getCurrentUser();
        if (user != null) {
            return user.getCompany();
        }
        return null;
    }

    /**
     * Mevcut kullanıcının şirket ID'sini alır.
     */
    public Long getCurrentCompanyId() {
        OurCompany company = getCurrentUserCompany();
        if (company != null) {
            return company.getId();
        }
        return null;
    }
}
