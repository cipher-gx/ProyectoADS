package com.proyecto.restaurante.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.restaurante.dto.DireccionRequestDto;
import com.proyecto.restaurante.dto.DireccionResponseDto;
import com.proyecto.restaurante.model.DireccionCliente;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.repository.DireccionClienteRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DireccionClienteService {

    private final DireccionClienteRepository direccionClienteRepository;

    // Coordenadas de la sucursal (puedes cambiarlas a la ubicación que elijas)
    private static final double SUCURSAL_LAT = 19.5045000;
    private static final double SUCURSAL_LON = -99.1469000;
    private static final BigDecimal RADIO_MAXIMO_KM = new BigDecimal("5.00");

    @Transactional
    public DireccionResponseDto agregarDireccion(Usuario cliente, DireccionRequestDto dto) {
        BigDecimal distanciaKm = calcularDistanciaKm(
                SUCURSAL_LAT, SUCURSAL_LON,
                dto.getLatitud().doubleValue(), dto.getLongitud().doubleValue()
        );

        if (distanciaKm.compareTo(RADIO_MAXIMO_KM) > 0) {
            throw new RuntimeException(
                "La dirección está a " + distanciaKm + " km de la sucursal. El radio máximo de entrega es de 5.0 km."
            );
        }

        List<DireccionCliente> existentes = direccionClienteRepository
                .findByClienteIdOrderByEsPrincipalDesc(cliente.getId());

        boolean marcarComoPrincipal = Boolean.TRUE.equals(dto.getEsPrincipal()) || existentes.isEmpty();

        if (marcarComoPrincipal) {
            for (DireccionCliente dir : existentes) {
                if (Boolean.TRUE.equals(dir.getEsPrincipal())) {
                    dir.setEsPrincipal(false);
                    direccionClienteRepository.save(dir);
                }
            }
        }

        DireccionCliente nueva = new DireccionCliente();
        nueva.setCliente(cliente);
        nueva.setDireccionTexto(dto.getDireccionTexto().trim());
        nueva.setLatitud(dto.getLatitud());
        nueva.setLongitud(dto.getLongitud());
        nueva.setDistanciaKm(distanciaKm);
        nueva.setEsPrincipal(marcarComoPrincipal);

        return mapearAResponse(direccionClienteRepository.save(nueva));
    }

    @Transactional(readOnly = true)
    public List<DireccionResponseDto> listarDirecciones(UUID clienteId) {
        return direccionClienteRepository.findByClienteIdOrderByEsPrincipalDesc(clienteId)
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Transactional
    public void eliminarDireccion(UUID clienteId, UUID direccionId) {
        DireccionCliente direccion = direccionClienteRepository.findById(direccionId)
                .orElseThrow(() -> new RuntimeException("Dirección no encontrada."));

        if (!direccion.getCliente().getId().equals(clienteId)) {
            throw new RuntimeException("No tienes permiso para eliminar esta dirección.");
        }

        direccionClienteRepository.delete(direccion);
    }

    // Fórmula de Haversine para calcular distancia en kilómetros entre dos coordenadas
    private BigDecimal calcularDistanciaKm(double lat1, double lon1, double lat2, double lon2) {
        final double RADIO_TIERRA_KM = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return BigDecimal.valueOf(RADIO_TIERRA_KM * c).setScale(2, RoundingMode.HALF_UP);
    }

    private DireccionResponseDto mapearAResponse(DireccionCliente d) {
        return new DireccionResponseDto(
                d.getId(),
                d.getCliente().getId(),
                d.getDireccionTexto(),
                d.getLatitud(),
                d.getLongitud(),
                d.getDistanciaKm(),
                d.getEsPrincipal()
        );
    }
}