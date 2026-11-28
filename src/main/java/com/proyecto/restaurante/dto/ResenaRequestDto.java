package com.proyecto.restaurante.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ResenaRequestDto {

    @NotNull(message = "La calificación de servicio es obligatoria")
    @Min(value = 1, message = "Mínimo 1 estrella")
    @Max(value = 5, message = "Máximo 5 estrellas")
    private Integer estrellasServicio;

    @NotNull(message = "La calificación de producto es obligatoria")
    @Min(value = 1, message = "Mínimo 1 estrella")
    @Max(value = 5, message = "Máximo 5 estrellas")
    private Integer estrellasProducto;

    @NotBlank(message = "El comentario es obligatorio")
    private String comentario;

    @NotBlank(message = "El origen de plataforma es obligatorio")
    private String origenPlataforma;
}