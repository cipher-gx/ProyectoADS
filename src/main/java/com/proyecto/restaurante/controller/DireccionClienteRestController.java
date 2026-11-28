package com.proyecto.restaurante.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.restaurante.dto.DireccionRequestDto;
import com.proyecto.restaurante.dto.DireccionResponseDto;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.service.DireccionClienteService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/direcciones")
@RequiredArgsConstructor
public class DireccionClienteRestController {

    private final DireccionClienteService direccionClienteService;

    @PostMapping
    public ResponseEntity<DireccionResponseDto> agregarDireccion(
            @Valid @RequestBody DireccionRequestDto dto,
            @AuthenticationPrincipal Usuario cliente) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(direccionClienteService.agregarDireccion(cliente, dto));
    }

    @GetMapping
    public ResponseEntity<List<DireccionResponseDto>> listarDirecciones(
            @AuthenticationPrincipal Usuario cliente) {
        return ResponseEntity.ok(direccionClienteService.listarDirecciones(cliente.getId()));
    }

    @DeleteMapping("/{direccionId}")
    public ResponseEntity<Void> eliminarDireccion(
            @PathVariable UUID direccionId,
            @AuthenticationPrincipal Usuario cliente) {
        direccionClienteService.eliminarDireccion(cliente.getId(), direccionId);
        return ResponseEntity.noContent().build();
    }
}