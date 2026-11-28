package com.proyecto.restaurante.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record DireccionResponseDto(
    UUID id,
    UUID clienteId,
    String direccionTexto,
    BigDecimal latitud,
    BigDecimal longitud,
    BigDecimal distanciaKm,
    Boolean esPrincipal
) {}