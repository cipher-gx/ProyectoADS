package com.proyecto.restaurante.service;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.restaurante.dto.ResenaRequestDto;
import com.proyecto.restaurante.dto.ResenaResponseDto;
import com.proyecto.restaurante.model.Resena;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.repository.ResenaRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ResenaService {

    private final ResenaRepository resenaRepository;

    private static final int MAX_PALABRAS = 1000;
    private static final Set<String> PLATAFORMAS_PERMITIDAS = Set.of(
            "APP", "PWA", "ANDROID", "IOS", "APP_MOVIL"
    );

    @Transactional
    public ResenaResponseDto crearResena(Usuario cliente, ResenaRequestDto dto) {
        String plataforma = dto.getOrigenPlataforma().trim().toUpperCase();
        if (!PLATAFORMAS_PERMITIDAS.contains(plataforma)) {
            throw new RuntimeException(
                "Las reseñas solo pueden enviarse desde la App móvil o PWA (valores permitidos: APP, PWA, ANDROID, IOS)."
            );
        }

        String comentarioLimpio = dto.getComentario().trim();
        int cantidadPalabras = comentarioLimpio.split("\\s+").length;
        if (cantidadPalabras > MAX_PALABRAS) {
            throw new RuntimeException(
                "El comentario excede el límite de 1000 palabras (enviadas: " + cantidadPalabras + ")."
            );
        }

        Resena resena = new Resena();
        resena.setCliente(cliente);
        resena.setEstrellasServicio(dto.getEstrellasServicio());
        resena.setEstrellasProducto(dto.getEstrellasProducto());
        resena.setComentario(comentarioLimpio);
        resena.setOrigenPlataforma(plataforma);

        return mapearAResponse(resenaRepository.save(resena));
    }

    @Transactional(readOnly = true)
    public List<ResenaResponseDto> listarTodas() {
        return resenaRepository.findAllByOrderByCreadoEnDesc()
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResenaResponseDto> listarMisResenas(UUID clienteId) {
        return resenaRepository.findByClienteIdOrderByCreadoEnDesc(clienteId)
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    private ResenaResponseDto mapearAResponse(Resena r) {
        return new ResenaResponseDto(
                r.getId(),
                r.getCliente().getId(),
                r.getCliente().getNombre(),
                r.getEstrellasServicio(),
                r.getEstrellasProducto(),
                r.getComentario(),
                r.getOrigenPlataforma(),
                r.getCreadoEn()
        );
    }
}