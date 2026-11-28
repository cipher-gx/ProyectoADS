package com.proyecto.restaurante.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import com.proyecto.restaurante.model.enums.CategoriaEspecial;
import com.proyecto.restaurante.model.enums.EstadoPropuesta;
import com.proyecto.restaurante.model.enums.TipoAccionPropuesta;
import com.proyecto.restaurante.model.enums.TurnoMenu;

public record PropuestaMenuResponseDto(
    UUID id,
    UUID chefId,
    String chefNombre,
    UUID platilloObjetivoId,
    TipoAccionPropuesta tipoAccion,
    String nombrePlatillo,
    String descripcion,
    BigDecimal precioSugerido,
    TurnoMenu turno,
    CategoriaEspecial categoria,
    EstadoPropuesta estado,
    LocalDateTime creadoEn
) {}