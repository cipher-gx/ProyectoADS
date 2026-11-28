package com.proyecto.restaurante.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import com.proyecto.restaurante.model.enums.EstadoReservacion;

public record ReservacionResponseDto(
    UUID id,
    UUID clienteId,
    String clienteNombre,
    UUID mesaId,
    Integer numeroMesa,
    LocalDateTime fechaHoraCita,
    LocalDateTime fechaHoraTolerancia,
    Integer numPersonas,
    BigDecimal anticipoPagado,
    Boolean reagendada,
    EstadoReservacion estado,
    String folioCancelacion,
    BigDecimal montoReembolso
) {}