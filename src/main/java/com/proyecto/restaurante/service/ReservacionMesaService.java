package com.proyecto.restaurante.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.restaurante.dto.ReagendarRequestDto;
import com.proyecto.restaurante.dto.ReservacionRequestDto;
import com.proyecto.restaurante.dto.ReservacionResponseDto;
import com.proyecto.restaurante.model.Mesa;
import com.proyecto.restaurante.model.Reservacion;
import com.proyecto.restaurante.model.Usuario;
import com.proyecto.restaurante.model.enums.EstadoMesa;
import com.proyecto.restaurante.model.enums.EstadoReservacion;
import com.proyecto.restaurante.model.enums.RolUsuario;
import com.proyecto.restaurante.repository.MesaRepository;
import com.proyecto.restaurante.repository.ReservacionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReservacionMesaService {

    private final MesaRepository mesaRepository;
    private final ReservacionRepository reservacionRepository;

    private static final BigDecimal CONSUMO_BASE_POR_PERSONA = new BigDecimal("200.00");
    private static final List<EstadoReservacion> ESTADOS_ACTIVOS =
            List.of(EstadoReservacion.CONFIRMADA, EstadoReservacion.EN_CURSO);

    public List<Mesa> consultarMapaMesas() {
        return mesaRepository.findAllByOrderByNumeroMesaAsc();
    }

    @Transactional(readOnly = true)
    public List<ReservacionResponseDto> consultarMisReservaciones(UUID clienteId) {
        return reservacionRepository.findByClienteIdOrderByFechaHoraCitaDesc(clienteId)
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Transactional
    public ReservacionResponseDto crearReservacion(Usuario cliente, ReservacionRequestDto dto) {
        Mesa mesa = mesaRepository.findById(dto.getMesaId())
                .orElseThrow(() -> new RuntimeException("Mesa no encontrada."));

        if (dto.getNumPersonas() > mesa.getCapacidad()) {
            throw new RuntimeException("La mesa #" + mesa.getNumeroMesa()
                    + " tiene capacidad máxima para " + mesa.getCapacidad() + " personas.");
        }

        validarDisponibilidadYCuota(mesa.getId(), dto.getFechaHoraCita(), null);

        BigDecimal consumoEstimado = CONSUMO_BASE_POR_PERSONA
                .multiply(BigDecimal.valueOf(dto.getNumPersonas()));

        BigDecimal anticipo = consumoEstimado.multiply(new BigDecimal("0.50"))
                .setScale(2, RoundingMode.HALF_UP);

        Reservacion reservacion = new Reservacion();
        reservacion.setCliente(cliente);
        reservacion.setMesa(mesa);
        reservacion.setFechaHoraCita(dto.getFechaHoraCita());
        reservacion.setFechaHoraTolerancia(dto.getFechaHoraCita().plusMinutes(15));
        reservacion.setNumPersonas(dto.getNumPersonas());
        reservacion.setAnticipoPagado(anticipo);
        reservacion.setReagendada(false);
        reservacion.setEstado(EstadoReservacion.CONFIRMADA);

        mesa.setEstado(EstadoMesa.RESERVADA);
        mesaRepository.save(mesa);

        return mapearAResponse(reservacionRepository.save(reservacion));
    }

    @Transactional
    public ReservacionResponseDto reagendarReservacion(
            UUID reservacionId, Usuario usuario, ReagendarRequestDto dto) {
        Reservacion res = obtenerYValidarPropietario(reservacionId, usuario);

        if (res.getEstado() != EstadoReservacion.CONFIRMADA) {
            throw new RuntimeException("Solo se pueden reagendar reservaciones en estado CONFIRMADA.");
        }
        if (Boolean.TRUE.equals(res.getReagendada())) {
            throw new RuntimeException("Esta reservación ya fue reagendada una vez.");
        }

        validarDisponibilidadYCuota(res.getMesa().getId(), dto.getNuevaFechaHoraCita(), res.getId());

        res.setFechaHoraCita(dto.getNuevaFechaHoraCita());
        res.setFechaHoraTolerancia(dto.getNuevaFechaHoraCita().plusMinutes(15));
        res.setReagendada(true);

        return mapearAResponse(reservacionRepository.save(res));
    }

    @Transactional
    public ReservacionResponseDto cancelarReservacion(UUID reservacionId, Usuario usuario) {
        Reservacion res = obtenerYValidarPropietario(reservacionId, usuario);

        if (res.getEstado() != EstadoReservacion.CONFIRMADA) {
            throw new RuntimeException("Solo se pueden cancelar reservaciones en estado CONFIRMADA.");
        }

        long horasRestantes = Duration.between(LocalDateTime.now(), res.getFechaHoraCita()).toHours();
        BigDecimal porcentajeReembolso = horasRestantes >= 24
                ? BigDecimal.ONE
                : new BigDecimal("0.25");

        BigDecimal montoReembolso = res.getAnticipoPagado()
                .multiply(porcentajeReembolso)
                .setScale(2, RoundingMode.HALF_UP);

        res.setEstado(EstadoReservacion.CANCELADA);
        res.setMontoReembolso(montoReembolso);
        res.setFolioCancelacion("CANC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        Mesa mesa = res.getMesa();
        if (mesa.getEstado() == EstadoMesa.RESERVADA) {
            mesa.setEstado(EstadoMesa.DISPONIBLE);
            mesaRepository.save(mesa);
        }

        return mapearAResponse(reservacionRepository.save(res));
    }

    @Transactional
    public ReservacionResponseDto hacerCheckIn(UUID reservacionId) {
        Reservacion res = reservacionRepository.findById(reservacionId)
                .orElseThrow(() -> new RuntimeException("Reservación no encontrada."));

        if (res.getEstado() != EstadoReservacion.CONFIRMADA) {
            throw new RuntimeException("La reservación no está en estado CONFIRMADA.");
        }
        if (LocalDateTime.now().isAfter(res.getFechaHoraTolerancia())) {
            throw new RuntimeException("La tolerancia de 15 minutos ya expiró.");
        }

        res.setEstado(EstadoReservacion.EN_CURSO);
        Mesa mesa = res.getMesa();
        mesa.setEstado(EstadoMesa.OCUPADA);
        mesaRepository.save(mesa);

        return mapearAResponse(reservacionRepository.save(res));
    }

    @Transactional
    public ReservacionResponseDto anularPorRetardo(UUID reservacionId) {
        Reservacion res = reservacionRepository.findById(reservacionId)
                .orElseThrow(() -> new RuntimeException("Reservación no encontrada."));

        if (res.getEstado() != EstadoReservacion.CONFIRMADA) {
            throw new RuntimeException("Solo se pueden expirar reservaciones en estado CONFIRMADA.");
        }
        if (LocalDateTime.now().isBefore(res.getFechaHoraTolerancia())) {
            throw new RuntimeException("Aún no vence el tiempo de tolerancia de 15 minutos.");
        }

        res.setEstado(EstadoReservacion.EXPIRADA_TOLERANCIA);
        res.setMontoReembolso(BigDecimal.ZERO);

        Mesa mesa = res.getMesa();
        if (mesa.getEstado() == EstadoMesa.RESERVADA) {
            mesa.setEstado(EstadoMesa.DISPONIBLE);
            mesaRepository.save(mesa);
        }

        return mapearAResponse(reservacionRepository.save(res));
    }

    private void validarDisponibilidadYCuota(UUID mesaId, LocalDateTime fechaCita, UUID excluirId) {
        LocalDateTime inicio = fechaCita.minusHours(2);
        LocalDateTime fin = fechaCita.plusHours(2);

        if (reservacionRepository.existeTraslapeMesa(mesaId, ESTADOS_ACTIVOS, inicio, fin, excluirId)) {
            throw new RuntimeException("La mesa ya tiene una reservación en ese horario.");
        }

        if (esHoraPico(fechaCita.toLocalTime())) {
            long totalMesas = mesaRepository.count();
            long reservadasEnBloque = reservacionRepository.contarMesasReservadasEnBloque(
                    ESTADOS_ACTIVOS, inicio, fin, excluirId);
            long limiteMesas = (long) Math.floor(totalMesas * 0.60);

            if (reservadasEnBloque + 1 > limiteMesas) {
                throw new RuntimeException(
                        "En hora pico solo se permite reservar hasta el 60% de las mesas.");
            }
        }
    }

    // Hora pico: comida (13:00-16:00) y cena (19:00-22:00)
    private boolean esHoraPico(LocalTime hora) {
        boolean picoComida = !hora.isBefore(LocalTime.of(13, 0)) && hora.isBefore(LocalTime.of(16, 0));
        boolean picoCena = !hora.isBefore(LocalTime.of(19, 0)) && hora.isBefore(LocalTime.of(22, 0));
        return picoComida || picoCena;
    }

    private Reservacion obtenerYValidarPropietario(UUID reservacionId, Usuario usuario) {
        Reservacion res = reservacionRepository.findById(reservacionId)
                .orElseThrow(() -> new RuntimeException("Reservación no encontrada."));

        boolean esAdmin = usuario.getRol() == RolUsuario.ADMIN;
        if (!esAdmin && !res.getCliente().getId().equals(usuario.getId())) {
            throw new RuntimeException("No tienes permiso para modificar esta reservación.");
        }
        return res;
    }

    private ReservacionResponseDto mapearAResponse(Reservacion r) {
        return new ReservacionResponseDto(
                r.getId(),
                r.getCliente().getId(),
                r.getCliente().getNombre(),
                r.getMesa().getId(),
                r.getMesa().getNumeroMesa(),
                r.getFechaHoraCita(),
                r.getFechaHoraTolerancia(),
                r.getNumPersonas(),
                r.getAnticipoPagado(),
                r.getReagendada(),
                r.getEstado(),
                r.getFolioCancelacion(),
                r.getMontoReembolso()
        );
    }
}