package com.proyecto.restaurante.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReservacionRequestDto {

    @NotNull(message = "El ID de la mesa es obligatorio")
    private UUID mesaId;

    @NotNull(message = "La fecha y hora de la cita es obligatoria")
    @Future(message = "La fecha de reservación debe ser futura")
    private LocalDateTime fechaHoraCita;

    @NotNull(message = "El número de personas es obligatorio")
    @Min(value = 1, message = "Debe haber al menos 1 persona")
    private Integer numPersonas;
}