package com.proyecto.restaurante.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.proyecto.restaurante.model.Platillo;
import com.proyecto.restaurante.model.enums.TurnoMenu;

public interface PlatilloRepository extends JpaRepository<Platillo, UUID> {

    @Query("SELECT p FROM Platillo p WHERE p.disponible = true " +
           "AND (p.turno = :turnoActual OR p.turno = com.proyecto.restaurante.model.enums.TurnoMenu.GENERAL " +
           "OR p.categoria IN (com.proyecto.restaurante.model.enums.CategoriaEspecial.INFANTIL, " +
           "com.proyecto.restaurante.model.enums.CategoriaEspecial.VEGETARIANO))")
    List<Platillo> findMenuActivoPorTurno(@Param("turnoActual") TurnoMenu turnoActual);
}