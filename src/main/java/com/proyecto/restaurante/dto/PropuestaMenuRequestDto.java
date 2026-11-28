package com.proyecto.restaurante.dto;

import java.math.BigDecimal;
import java.util.UUID;

import com.proyecto.restaurante.model.enums.CategoriaEspecial;
import com.proyecto.restaurante.model.enums.TipoAccionPropuesta;
import com.proyecto.restaurante.model.enums.TurnoMenu;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PropuestaMenuRequestDto {

    @NotNull(message = "El tipo de acción es obligatorio (ANADIR_PLATILLO o QUITAR_PLATILLO)")
    private TipoAccionPropuesta tipoAccion;

    // Obligatorio solo si tipoAccion == QUITAR_PLATILLO
    private UUID platilloObjetivoId;

    @NotBlank(message = "El nombre del platillo es obligatorio")
    private String nombrePlatillo;

    @NotBlank(message = "La descripción o justificación es obligatoria")
    private String descripcion;

    @DecimalMin(value = "0.01", message = "El precio sugerido debe ser mayor a 0")
    private BigDecimal precioSugerido;

    @NotNull(message = "El turno es obligatorio")
    private TurnoMenu turno;

    @NotNull(message = "La categoría es obligatoria")
    private CategoriaEspecial categoria;
}