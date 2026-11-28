package com.proyecto.restaurante.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.proyecto.restaurante.model.Pedido;
import com.proyecto.restaurante.model.enums.EstadoPedido;

public interface PedidoRepository extends JpaRepository<Pedido, UUID> {
    List<Pedido> findByEstadoInOrderByCreadoEnAsc(List<EstadoPedido> estados);
    List<Pedido> findByClienteIdOrderByCreadoEnDesc(UUID clienteId);
    long countByEstado(EstadoPedido estado);
    Optional<Pedido> findFirstByEstadoOrderByIngresoColaChefAsc(EstadoPedido estado);

    List<Pedido> findByEstadoAndLimiteAceptacionBefore(
            EstadoPedido estado, LocalDateTime ahora);

    List<Pedido> findByEstadoInAndLimiteModificacionBefore(
            List<EstadoPedido> estados, LocalDateTime ahora);
}