package com.proyecto.restaurante.scheduler;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.restaurante.model.Mesa;
import com.proyecto.restaurante.model.Pedido;
import com.proyecto.restaurante.model.Reservacion;
import com.proyecto.restaurante.model.enums.EstadoMesa;
import com.proyecto.restaurante.model.enums.EstadoPedido;
import com.proyecto.restaurante.model.enums.EstadoReservacion;
import com.proyecto.restaurante.repository.MesaRepository;
import com.proyecto.restaurante.repository.PedidoRepository;
import com.proyecto.restaurante.repository.ReservacionRepository;
import com.proyecto.restaurante.service.NotificacionRealtimeService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RestauranteScheduler {

    private final ReservacionRepository reservacionRepository;
    private final MesaRepository mesaRepository;
    private final PedidoRepository pedidoRepository;
    private final NotificacionRealtimeService notificacionRealtimeService;

    // 1. Cada 60 segundos: expira reservaciones cuya tolerancia de 15 min ya venció
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void expirarReservacionesVencidas() {
        List<Reservacion> vencidas = reservacionRepository
                .findByEstadoAndFechaHoraToleranciaBefore(
                        EstadoReservacion.CONFIRMADA, LocalDateTime.now());

        for (Reservacion res : vencidas) {
            res.setEstado(EstadoReservacion.EXPIRADA_TOLERANCIA);
            res.setMontoReembolso(BigDecimal.ZERO);
            reservacionRepository.save(res);

            Mesa mesa = res.getMesa();
            if (mesa.getEstado() == EstadoMesa.RESERVADA) {
                mesa.setEstado(EstadoMesa.DISPONIBLE);
                mesaRepository.save(mesa);
                notificacionRealtimeService.notificarCambioMesa(mesa.getId(), EstadoMesa.DISPONIBLE.name());
            }
        }
    }

    // 2. Cada 30 segundos: cancela pedidos que nadie aceptó antes de su límite de aceptación
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void cancelarPedidosSinAceptar() {
        List<Pedido> expirados = pedidoRepository
                .findByEstadoAndLimiteAceptacionBefore(
                        EstadoPedido.PENDIENTE_ACEPTACION, LocalDateTime.now());

        for (Pedido pedido : expirados) {
            pedido.setEstado(EstadoPedido.CANCELADO);
            pedidoRepository.save(pedido);

            notificacionRealtimeService.notificarEstadoPedido(pedido.getId(), EstadoPedido.CANCELADO.name());
            notificacionRealtimeService.notificarKds("PEDIDO_CANCELADO_TIMEOUT", pedido.getId());
        }
    }

    // 3. Cada 30 segundos: cierra la ventana de 5 min de modificación y pasa el pedido a EN_PREPARACION
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void ingresarPedidosAColaCocina() {
        List<EstadoPedido> estadosEnVentana = List.of(EstadoPedido.ACEPTADO, EstadoPedido.STANDBY);
        LocalDateTime ahora = LocalDateTime.now();

        List<Pedido> listosParaCocina = pedidoRepository
                .findByEstadoInAndLimiteModificacionBefore(estadosEnVentana, ahora);

        for (Pedido pedido : listosParaCocina) {
            pedido.setEstado(EstadoPedido.EN_PREPARACION);
            if (pedido.getIngresoColaChef() == null) {
                pedido.setIngresoColaChef(ahora);
            }
            pedidoRepository.save(pedido);

            notificacionRealtimeService.notificarEstadoPedido(pedido.getId(), EstadoPedido.EN_PREPARACION.name());
            notificacionRealtimeService.notificarKds("PEDIDO_EN_PREPARACION", pedido.getId());
        }
    }
}