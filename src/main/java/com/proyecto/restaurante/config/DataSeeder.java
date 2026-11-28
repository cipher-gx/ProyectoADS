package com.proyecto.restaurante.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.model.enums.RolUsuario;
import com.proyecto.restaurante.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        String correoAdmin = "admin@restaurante.com";
        if (usuarioRepository.findByCorreo(correoAdmin).isEmpty()) {
            Usuario admin = new Usuario();
            admin.setCorreo(correoAdmin);
            admin.setHash_password(passwordEncoder.encode("Admin123!"));
            admin.setNombre("Administrador");
            admin.setTelefono("5500000000");
            admin.setRol(RolUsuario.ADMIN);
            admin.setActivo(true);
            usuarioRepository.save(admin);
            System.out.println("Usuario ADMIN inicial creado: " + correoAdmin);
        }
    }
}