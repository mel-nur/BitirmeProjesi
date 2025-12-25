package com.melikenur.bitirmeProjesi.config;

import com.melikenur.bitirmeProjesi.util.JwtTokenUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private final UserDetailsService userDetailsService;
    private final JwtTokenUtil jwtTokenUtil;

    public JwtRequestFilter(UserDetailsService userDetailsService, JwtTokenUtil jwtTokenUtil) {
        this.userDetailsService = userDetailsService;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        final String requestTokenHeader = request.getHeader("Authorization");
        final String path = request.getRequestURI();
        final String method = request.getMethod();
        
        System.out.println("[JWT FILTER] " + method + " " + path);
        System.out.println("[JWT FILTER] Auth header: " + (requestTokenHeader != null ? "PRESENT" : "MISSING"));

        String username = null;
        String jwtToken = null;

        // Token'ı Header'dan al
        if (requestTokenHeader != null && requestTokenHeader.startsWith("Bearer ")) {
            jwtToken = requestTokenHeader.substring(7);
            try {
                username = jwtTokenUtil.getUsernameFromToken(jwtToken);
                System.out.println("[JWT FILTER] Token valid for user: " + username);
            } catch (Exception e) {
                System.out.println("[JWT FILTER] Token invalid: " + e.getMessage());
                logger.warn("JWT Token geçersiz veya süresi dolmuş: " + e.getMessage());
            }
        } else if (requestTokenHeader != null) {
            System.out.println("[JWT FILTER] Invalid Bearer format: " + requestTokenHeader);
        }

        // Token geçerliyse ve kullanıcı henüz doğrulanmadıysa, kimlik doğrulama yap
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {

            UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);

            if (jwtTokenUtil.validateToken(jwtToken, userDetails)) {
                // Kullanıcıyı doğrulanmış olarak Spring Security bağlamına ekle
                UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authenticationToken);
                System.out.println("[JWT FILTER] Authentication set for: " + username + " with authorities: " + userDetails.getAuthorities());
            }
        }
        
        System.out.println("[JWT FILTER] Current auth in context: " + SecurityContextHolder.getContext().getAuthentication());
        
        chain.doFilter(request, response);
    }
}