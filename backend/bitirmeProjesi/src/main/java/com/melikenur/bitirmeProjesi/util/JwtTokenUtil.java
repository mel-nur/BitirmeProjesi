package com.melikenur.bitirmeProjesi.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Component
public class JwtTokenUtil {

    // Token imzalama için kullanılan gizli anahtar (application.properties'ten okunacak)
    @Value("${jwt.secret}")
    private String SECRET_KEY;

    // Token'ın geçerlilik süresi (24 saat)
    private static final long JWT_TOKEN_VALIDITY = 24 * 60 * 60 * 1000;

    // İmzalama anahtarını (Secret Key) byte dizisinden Key nesnesine çevirir
    private Key getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(SECRET_KEY);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    // --- TOKEN OLUŞTURMA ---
    public String generateToken(UserDetails userDetails) {
        Map<String, Object> claims = new HashMap<>();
        // Kullanıcının rolünü (yetkisini) token içine ekliyoruz
        claims.put("roles", userDetails.getAuthorities());

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(userDetails.getUsername()) // Token'ın sahibi (kullanıcı adı)
                .setIssuedAt(new Date(System.currentTimeMillis())) // Oluşturulma zamanı
                .setExpiration(new Date(System.currentTimeMillis() + JWT_TOKEN_VALIDITY)) // Son kullanma zamanı
                .signWith(getSigningKey(), SignatureAlgorithm.HS256) // Anahtar ile imzalama
                .compact();
    }

    // --- TOKEN'I AYRIŞTIRMA VE DOĞRULAMA ---

    // JwtTokenUtil.java dosyasında 52. satır civarındaki metodu güncelleyin:
    private Claims getAllClaimsFromToken(String token) {
        // EN GÜNCEL VE HATASIZ OLMASI GEREKEN SÖZ DİZİMİ:
        // Jwts.parser() metodunun doğrudan setSigningKey() yerine
        // key'i build() öncesinde vermesi gerekir.

        return Jwts.parser()
                // setSigningKey yerine, parser'ı Keys ile yapılandırıyoruz
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // Token'dan belirli bir 'Claim' (örneğin kullanıcı adı) çıkarılır
    public <T> T getClaimFromToken(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = getAllClaimsFromToken(token);
        return claimsResolver.apply(claims);
    }

    public String getUsernameFromToken(String token) {
        return getClaimFromToken(token, Claims::getSubject);
    }

    // Token'ın geçerli olup olmadığını kontrol eder
    public Boolean validateToken(String token, UserDetails userDetails) {
        final String username = getUsernameFromToken(token);
        return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }

    // Token'ın süresinin dolup dolmadığını kontrol eder
    private Boolean isTokenExpired(String token) {
        final Date expiration = getClaimFromToken(token, Claims::getExpiration);
        return expiration.before(new Date());
    }
}