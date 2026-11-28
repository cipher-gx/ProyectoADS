package com.proyecto.restaurante.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record ResenaResponseDto(
    UUID id,
    UUID clienteId,
    String clienteNombre,
    Integer estrellasServicio,
    Integer estrellasProducto,
    String comentario,
    String origenPlataforma,
    LocalDateTime creadoEn
) {}