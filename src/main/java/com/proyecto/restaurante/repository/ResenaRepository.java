package com.proyecto.restaurante.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.restaurante.model.Resena;

public interface ResenaRepository extends JpaRepository<Resena, UUID> {
    List<Resena> findAllByOrderByCreadoEnDesc();
    List<Resena> findByClienteIdOrderByCreadoEnDesc(UUID clienteId);
}
