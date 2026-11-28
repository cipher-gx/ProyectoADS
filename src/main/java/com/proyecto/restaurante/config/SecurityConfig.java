package com.proyecto.restaurante.config;

import java.util.List;

import org.springframework.http.HttpMethod;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/auth/login",
                    "/api/auth/registro",
                    "/api/auth/recuperar",
                    "/api/auth/validar-codigo",
                    "/api/auth/restablecer-password",
                    "/ws/**"
                ).permitAll()
                .requestMatchers("/api/auth/registro-empleado").hasRole("ADMIN")
                .requestMatchers("/api/pedidos/kds").hasAnyRole("CHEF", "MESERO", "ADMIN")
                .requestMatchers("/api/pedidos/*/aceptar", "/api/pedidos/*/listo").hasAnyRole("CHEF", "ADMIN")
                .requestMatchers("/api/pedidos/**").hasAnyRole("CLIENTE", "MESERO", "CHEF", "ADMIN")
                .requestMatchers("/api/menu").hasAnyRole("CLIENTE", "MESERO", "CHEF", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/menu/ingredientes").hasRole("ADMIN")
                .requestMatchers("/api/menu/propuestas/**", "/api/menu/ingredientes").hasAnyRole("CHEF", "ADMIN")
                .requestMatchers("/api/direcciones/**").hasAnyRole("CLIENTE", "ADMIN")
                .requestMatchers("/api/reservaciones/mesas").hasAnyRole("CLIENTE", "MESERO", "ADMIN")
                .requestMatchers("/api/reservaciones/*/checkin", "/api/reservaciones/*/expirar").hasAnyRole("MESERO", "ADMIN")
                .requestMatchers("/api/reservaciones/**").hasAnyRole("CLIENTE", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/resenas").hasAnyRole("CLIENTE", "ADMIN")
                .requestMatchers("/api/resenas/mias").hasAnyRole("CLIENTE", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/resenas").hasAnyRole("CLIENTE", "MESERO", "CHEF", "ADMIN")
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}