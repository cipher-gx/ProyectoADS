package com.proyecto.restaurante.service;

import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.restaurante.dto.IngredienteRequestDto;
import com.proyecto.restaurante.dto.PropuestaMenuRequestDto;
import com.proyecto.restaurante.dto.PropuestaMenuResponseDto;
import com.proyecto.restaurante.model.Ingrediente;
import com.proyecto.restaurante.model.Platillo;
import com.proyecto.restaurante.model.PropuestaMenu;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.model.enums.EstadoPropuesta;
import com.proyecto.restaurante.model.enums.TipoAccionPropuesta;
import com.proyecto.restaurante.model.enums.TurnoMenu;
import com.proyecto.restaurante.repository.IngredienteRepository;
import com.proyecto.restaurante.repository.PlatilloRepository;
import com.proyecto.restaurante.repository.PropuestaMenuRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MenuCocinaService {

    private final PlatilloRepository platilloRepository;
    private final PropuestaMenuRepository propuestaMenuRepository;
    private final IngredienteRepository ingredienteRepository;

    public List<Platillo> consultarMenuActivoPorTurnoActual() {
        TurnoMenu turnoActual = obtenerTurnoActual();
        return platilloRepository.findMenuActivoPorTurno(turnoActual);
    }

    @Transactional
    public PropuestaMenuResponseDto crearPropuestaChef(PropuestaMenuRequestDto dto, Usuario chef) {
        PropuestaMenu propuesta = new PropuestaMenu();
        propuesta.setChef(chef);
        propuesta.setTipoAccion(dto.getTipoAccion());
        propuesta.setNombrePlatillo(dto.getNombrePlatillo());
        propuesta.setDescripcion(dto.getDescripcion());
        propuesta.setPrecioSugerido(dto.getPrecioSugerido());
        propuesta.setTurno(dto.getTurno());
        propuesta.setCategoria(dto.getCategoria());
        propuesta.setEstado(EstadoPropuesta.PENDIENTE);

        if (dto.getTipoAccion() == TipoAccionPropuesta.QUITAR_PLATILLO) {
            if (dto.getPlatilloObjetivoId() == null) {
                throw new RuntimeException("Debes indicar el ID del platillo a quitar.");
            }
            Platillo objetivo = platilloRepository.findById(dto.getPlatilloObjetivoId())
                    .orElseThrow(() -> new RuntimeException("Platillo objetivo no encontrado."));
            propuesta.setPlatilloObjetivo(objetivo);
        }

        PropuestaMenu guardada = propuestaMenuRepository.save(propuesta);
        return mapearAResponse(guardada);
    }

    @Transactional(readOnly = true)
    public List<PropuestaMenuResponseDto> consultarPropuestasChef(UUID chefId) {
        return propuestaMenuRepository.findByChefIdOrderByCreadoEnDesc(chefId)
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    public List<Ingrediente> consultarExistenciasIngredientes() {
        return ingredienteRepository.findAllByOrderByNombreAsc();
    }

    private TurnoMenu obtenerTurnoActual() {
        LocalTime ahora = LocalTime.now();
        if (!ahora.isBefore(LocalTime.of(8, 0)) && ahora.isBefore(LocalTime.of(12, 0))) {
            return TurnoMenu.DESAYUNO;
        } else if (!ahora.isBefore(LocalTime.of(12, 0)) && ahora.isBefore(LocalTime.of(18, 0))) {
            return TurnoMenu.COMIDA;
        } else if (!ahora.isBefore(LocalTime.of(18, 0)) && !ahora.isAfter(LocalTime.of(23, 0))) {
            return TurnoMenu.CENA;
        }
        return TurnoMenu.GENERAL;
    }

    @Transactional
    public Ingrediente crearIngrediente(IngredienteRequestDto dto) {
        Ingrediente ingrediente = new Ingrediente();
        ingrediente.setNombre(dto.getNombre().trim());
        ingrediente.setExistenciaActual(dto.getExistenciaActual());
        ingrediente.setStockMinimo(dto.getStockMinimo());
        return ingredienteRepository.save(ingrediente);
    }

    private PropuestaMenuResponseDto mapearAResponse(PropuestaMenu p) {
        return new PropuestaMenuResponseDto(
                p.getId(),
                p.getChef().getId(),
                p.getChef().getNombre(),
                p.getPlatilloObjetivo() != null ? p.getPlatilloObjetivo().getId() : null,
                p.getTipoAccion(),
                p.getNombrePlatillo(),
                p.getDescripcion(),
                p.getPrecioSugerido(),
                p.getTurno(),
                p.getCategoria(),
                p.getEstado(),
                p.getCreadoEn()
        );
    }
}