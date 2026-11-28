package com.proyecto.restaurante.config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.proyecto.restaurante.model.Ingrediente;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.model.enums.RolUsuario;
import com.proyecto.restaurante.repository.IngredienteRepository;
import com.proyecto.restaurante.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final IngredienteRepository ingredienteRepository;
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

        if (ingredienteRepository.count() == 0) {
            ingredienteRepository.saveAll(List.of(
                crearIngrediente("Tomate Verde", "15.00", "5.00"),
                crearIngrediente("Carne de Res", "20.00", "8.00"),
                crearIngrediente("Queso Oaxaca", "4.50", "5.00"),
                crearIngrediente("Tortilla de Maíz", "30.00", "10.00"),
                crearIngrediente("Aguacate", "12.00", "4.00")
            ));
            System.out.println("Ingredientes iniciales precargados.");
        }
    }

    private Ingrediente crearIngrediente(String nombre, String existencia, String stockMinimo) {
        Ingrediente ing = new Ingrediente();
        ing.setNombre(nombre);
        ing.setExistenciaActual(new BigDecimal(existencia));
        ing.setStockMinimo(new BigDecimal(stockMinimo));
        return ing;
    }
}