package com.proyecto.restaurante.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.proyecto.restaurante.model.Reservacion;
import com.proyecto.restaurante.model.enums.EstadoReservacion;

public interface ReservacionRepository extends JpaRepository<Reservacion, UUID> {

    List<Reservacion> findByClienteIdOrderByFechaHoraCitaDesc(UUID clienteId);

    @Query("SELECT COUNT(r) > 0 FROM Reservacion r WHERE r.mesa.id = :mesaId " +
           "AND r.estado IN (:estados) " +
           "AND r.fechaHoraCita BETWEEN :inicio AND :fin " +
           "AND (:excluirId IS NULL OR r.id <> :excluirId)")
    boolean existeTraslapeMesa(
            @Param("mesaId") UUID mesaId,
            @Param("estados") List<EstadoReservacion> estados,
            @Param("inicio") LocalDateTime inicio,
            @Param("fin") LocalDateTime fin,
            @Param("excluirId") UUID excluirId);

    @Query("SELECT COUNT(DISTINCT r.mesa.id) FROM Reservacion r " +
           "WHERE r.estado IN (:estados) " +
           "AND r.fechaHoraCita BETWEEN :inicio AND :fin " +
           "AND (:excluirId IS NULL OR r.id <> :excluirId)")
    long contarMesasReservadasEnBloque(
            @Param("estados") List<EstadoReservacion> estados,
            @Param("inicio") LocalDateTime inicio,
            @Param("fin") LocalDateTime fin,
            @Param("excluirId") UUID excluirId);

    List<Reservacion> findByEstadoAndFechaHoraToleranciaBefore(
            EstadoReservacion estado, LocalDateTime ahora);
}