package com.proyecto.restaurante.service;

import java.util.Map;
import java.util.UUID;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificacionRealtimeService {

    private final SimpMessagingTemplate messagingTemplate;

    public void notificarKds(String evento, Object payload) {
        messagingTemplate.convertAndSend("/topic/kds", (Object) Map.of(
                "evento", evento,
                "datos", payload
        ));
    }

    public void notificarCambioMesa(UUID mesaId, String nuevoEstado) {
        messagingTemplate.convertAndSend("/topic/mesas", (Object) Map.of(
                "mesaId", mesaId,
                "estado", nuevoEstado
        ));
    }

    public void notificarEstadoPedido(UUID pedidoId, String nuevoEstado) {
        messagingTemplate.convertAndSend("/topic/pedidos/" + pedidoId, (Object) Map.of(
                "pedidoId", pedidoId,
                "estado", nuevoEstado
        ));
    }
}