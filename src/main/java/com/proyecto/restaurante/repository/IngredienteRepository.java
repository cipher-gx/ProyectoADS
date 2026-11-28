package com.proyecto.restaurante.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.restaurante.model.Ingrediente;

public interface IngredienteRepository extends JpaRepository<Ingrediente, UUID> {
    List<Ingrediente> findAllByOrderByNombreAsc();
}