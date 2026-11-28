package com.proyecto.restaurante.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.restaurante.model.PropuestaMenu;

public interface PropuestaMenuRepository extends JpaRepository<PropuestaMenu, UUID> {
    List<PropuestaMenu> findByChefIdOrderByCreadoEnDesc(UUID chefId);
}