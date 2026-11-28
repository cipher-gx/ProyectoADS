package com.proyecto.restaurante.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class IngredienteRequestDto {

    @NotBlank(message = "El nombre del ingrediente es obligatorio")
    private String nombre;

    @NotNull(message = "La existencia actual es obligatoria")
    @DecimalMin(value = "0.0", message = "La existencia no puede ser negativa")
    private BigDecimal existenciaActual;

    @NotNull(message = "El stock mínimo es obligatorio")
    @DecimalMin(value = "0.0", message = "El stock mínimo no puede ser negativo")
    private BigDecimal stockMinimo;
}