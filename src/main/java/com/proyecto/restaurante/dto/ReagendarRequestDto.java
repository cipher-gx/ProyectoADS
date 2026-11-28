package com.proyecto.restaurante.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReagendarRequestDto {

    @NotNull(message = "La nueva fecha y hora es obligatoria")
    @Future(message = "La nueva fecha debe ser futura")
    private LocalDateTime nuevaFechaHoraCita;
}