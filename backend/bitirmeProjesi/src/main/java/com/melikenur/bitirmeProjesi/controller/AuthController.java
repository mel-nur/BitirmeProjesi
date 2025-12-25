package com.melikenur.bitirmeProjesi.controller;

import com.melikenur.bitirmeProjesi.dto.JwtResponse;
import com.melikenur.bitirmeProjesi.dto.LoginRequest;
import com.melikenur.bitirmeProjesi.dto.RegisterRequest;
import com.melikenur.bitirmeProjesi.dto.RegisterResponse;
import com.melikenur.bitirmeProjesi.entity.OurCompany;
import com.melikenur.bitirmeProjesi.entity.User;
import com.melikenur.bitirmeProjesi.repository.OurCompanyRepository;
import com.melikenur.bitirmeProjesi.repository.UserRepository;
import com.melikenur.bitirmeProjesi.util.JwtTokenUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenUtil jwtTokenUtil;
    private final UserDetailsService userDetailsService;
    private final UserRepository userRepository;
    private final OurCompanyRepository ourCompanyRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthenticationManager authenticationManager, JwtTokenUtil jwtTokenUtil, 
                         UserDetailsService userDetailsService, UserRepository userRepository,
                         OurCompanyRepository ourCompanyRepository, PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenUtil = jwtTokenUtil;
        this.userDetailsService = userDetailsService;
        this.userRepository = userRepository;
        this.ourCompanyRepository = ourCompanyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // POST Uç Noktası: Giriş ve Token Üretimi
    // Örn: POST /auth/login
    @PostMapping("/login")
    public ResponseEntity<JwtResponse> createAuthenticationToken(@RequestBody LoginRequest authenticationRequest) {

        // 1. Kimlik Doğrulama: Kullanıcı adı ve şifrenin doğruluğunu kontrol et
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                authenticationRequest.getUsername(),
                authenticationRequest.getPassword()
        ));

        // 2. Kullanıcı Detaylarını Yükle
        final UserDetails userDetails = userDetailsService.loadUserByUsername(authenticationRequest.getUsername());

        // 3. JWT Token Üretimi
        final String token = jwtTokenUtil.generateToken(userDetails);

        // 4. Token'ı client'a geri döndür
        return ResponseEntity.ok(new JwtResponse(token));
    }

    // POST Uç Noktası: Kullanıcı Kaydı
    // Örn: POST /auth/register
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> registerUser(@RequestBody RegisterRequest registerRequest) {
        // Kullanıcı adı zaten varsa hata döndür
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            return ResponseEntity.badRequest().body(
                    new RegisterResponse("Bu kullanıcı adı zaten kullanılıyor.", false, null)
            );
        }

        // Email zaten varsa hata döndür
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            return ResponseEntity.badRequest().body(
                    new RegisterResponse("Bu email adı zaten kullanılıyor.", false, null)
            );
        }

        // Varsayılan şirket (Demo Şirketi) al veya oluştur
        OurCompany defaultCompany = ourCompanyRepository.findByName("Demo Şirketi");
        if (defaultCompany == null) {
            defaultCompany = new OurCompany();
            defaultCompany.setName("Demo Şirketi");
            defaultCompany.setTaxId("0000000000");
            defaultCompany = ourCompanyRepository.save(defaultCompany);
        }

        // Yeni kullanıcı oluştur
        User newUser = new User();
        newUser.setUsername(registerRequest.getUsername());
        newUser.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        newUser.setEmail(registerRequest.getEmail());
        newUser.setCompany(defaultCompany);  // Şirketi ata

        userRepository.save(newUser);

        return ResponseEntity.ok(new RegisterResponse(
                "Kayıt başarıyla tamamlandı. Lütfen giriş yapınız.",
                true,
                registerRequest.getUsername()
        ));
    }
}
