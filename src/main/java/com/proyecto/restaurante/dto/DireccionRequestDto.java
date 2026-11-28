package com.proyecto.restaurante.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DireccionRequestDto {

    @NotBlank(message = "La dirección es obligatoria")
    private String direccionTexto;

    @NotNull(message = "La latitud es obligatoria")
    private BigDecimal latitud;

    @NotNull(message = "La longitud es obligatoria")
    private BigDecimal longitud;

    private Boolean esPrincipal = false;
}