package com.proyecto.restaurante.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.restaurante.dto.IngredienteRequestDto;
import com.proyecto.restaurante.dto.PropuestaMenuRequestDto;
import com.proyecto.restaurante.dto.PropuestaMenuResponseDto;
import com.proyecto.restaurante.model.Ingrediente;
import com.proyecto.restaurante.model.Platillo;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.service.MenuCocinaService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/menu")
@RequiredArgsConstructor
public class MenuCocinaRestController {

    private final MenuCocinaService menuCocinaService;

    @GetMapping
    public ResponseEntity<List<Platillo>> consultarMenuActual() {
        return ResponseEntity.ok(menuCocinaService.consultarMenuActivoPorTurnoActual());
    }

    @PostMapping("/propuestas")
    public ResponseEntity<PropuestaMenuResponseDto> crearPropuesta(
            @Valid @RequestBody PropuestaMenuRequestDto dto,
            @AuthenticationPrincipal Usuario chef) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(menuCocinaService.crearPropuestaChef(dto, chef));
    }

    @GetMapping("/propuestas/mias")
    public ResponseEntity<List<PropuestaMenuResponseDto>> consultarPropuestasChef(
            @AuthenticationPrincipal Usuario chef) {
        return ResponseEntity.ok(menuCocinaService.consultarPropuestasChef(chef.getId()));
    }

    @GetMapping("/ingredientes")
    public ResponseEntity<List<Ingrediente>> consultarIngredientes() {
        return ResponseEntity.ok(menuCocinaService.consultarExistenciasIngredientes());
    }

    @PostMapping("/ingredientes")
    public ResponseEntity<Ingrediente> crearIngrediente(@Valid @RequestBody IngredienteRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(menuCocinaService.crearIngrediente(dto));
    }
}