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

import com.proyecto.restaurante.dto.ResenaRequestDto;
import com.proyecto.restaurante.dto.ResenaResponseDto;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.service.ResenaService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/resenas")
@RequiredArgsConstructor
public class ResenaRestController {

    private final ResenaService resenaService;

    @PostMapping
    public ResponseEntity<ResenaResponseDto> crearResena(
            @Valid @RequestBody ResenaRequestDto dto,
            @AuthenticationPrincipal Usuario cliente) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resenaService.crearResena(cliente, dto));
    }

    @GetMapping
    public ResponseEntity<List<ResenaResponseDto>> listarTodas() {
        return ResponseEntity.ok(resenaService.listarTodas());
    }

    @GetMapping("/mias")
    public ResponseEntity<List<ResenaResponseDto>> listarMisResenas(
            @AuthenticationPrincipal Usuario cliente) {
        return ResponseEntity.ok(resenaService.listarMisResenas(cliente.getId()));
    }
}