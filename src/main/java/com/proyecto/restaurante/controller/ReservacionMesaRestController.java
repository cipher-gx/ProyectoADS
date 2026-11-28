package com.proyecto.restaurante.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.restaurante.dto.ReagendarRequestDto;
import com.proyecto.restaurante.dto.ReservacionRequestDto;
import com.proyecto.restaurante.dto.ReservacionResponseDto;
import com.proyecto.restaurante.model.Mesa;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.service.ReservacionMesaService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reservaciones")
@RequiredArgsConstructor
public class ReservacionMesaRestController {

    private final ReservacionMesaService reservacionMesaService;

    @GetMapping("/mesas")
    public ResponseEntity<List<Mesa>> consultarMapaMesas() {
        return ResponseEntity.ok(reservacionMesaService.consultarMapaMesas());
    }

    @GetMapping("/mias")
    public ResponseEntity<List<ReservacionResponseDto>> consultarMisReservaciones(
            @AuthenticationPrincipal Usuario cliente) {
        return ResponseEntity.ok(reservacionMesaService.consultarMisReservaciones(cliente.getId()));
    }

    @PostMapping
    public ResponseEntity<ReservacionResponseDto> crearReservacion(
            @Valid @RequestBody ReservacionRequestDto dto,
            @AuthenticationPrincipal Usuario cliente) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservacionMesaService.crearReservacion(cliente, dto));
    }

    @PutMapping("/{id}/reagendar")
    public ResponseEntity<ReservacionResponseDto> reagendarReservacion(
            @PathVariable UUID id,
            @Valid @RequestBody ReagendarRequestDto dto,
            @AuthenticationPrincipal Usuario usuario) {
        return ResponseEntity.ok(reservacionMesaService.reagendarReservacion(id, usuario, dto));
    }

    @PostMapping("/{id}/cancelar")
    public ResponseEntity<ReservacionResponseDto> cancelarReservacion(
            @PathVariable UUID id,
            @AuthenticationPrincipal Usuario usuario) {
        return ResponseEntity.ok(reservacionMesaService.cancelarReservacion(id, usuario));
    }

    @PatchMapping("/{id}/checkin")
    public ResponseEntity<ReservacionResponseDto> hacerCheckIn(@PathVariable UUID id) {
        return ResponseEntity.ok(reservacionMesaService.hacerCheckIn(id));
    }

    @PatchMapping("/{id}/expirar")
    public ResponseEntity<ReservacionResponseDto> anularPorRetardo(@PathVariable UUID id) {
        return ResponseEntity.ok(reservacionMesaService.anularPorRetardo(id));
    }
}