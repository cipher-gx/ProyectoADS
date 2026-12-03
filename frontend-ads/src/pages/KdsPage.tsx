import { useEffect, useState } from 'react';
import { Flame, Clock, Check, X, CheckCheck, RefreshCw, Radio } from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { kdsService } from '../services/restauranteService';
import { crearClienteWebSocket } from '../services/websocketService';
import type { PedidoResponse } from '../types/restaurante.types';

const LIMITE_ACTIVAS = 10;
const LIMITE_STANDBY = 10;

export const KdsPage = () => {
  const [ordenes, setOrdenes] = useState<PedidoResponse[]>([]);
  const [ahora, setAhora] = useState(Date.now());

  const cargarTablero = async () => {
    try {
      const { data } = await kdsService.obtenerCola();
      setOrdenes(data);
    } catch {
      toast.error('No se pudo cargar el tablero KDS.');
    }
  };

  useEffect(() => {
    cargarTablero();

    const client = crearClienteWebSocket('/topic/kds', (evt) => {
      if (evt?.evento) {
        toast.info(`KDS: ${String(evt.evento).replaceAll('_', ' ')}`);
      }
      cargarTablero();
    });

    const reloj = setInterval(() => setAhora(Date.now()), 1000);

    return () => {
      client.deactivate();
      clearInterval(reloj);
    };
  }, []);

  const calcularSegundosRestantes = (limiteIso: string | null) => {
    if (!limiteIso) return 0;
    return Math.max(0, Math.floor((new Date(limiteIso).getTime() - ahora) / 1000));
  };

  const formatearSegundos = (seg: number) =>
    `${Math.floor(seg / 60)}:${seg % 60 < 10 ? '0' : ''}${seg % 60}`;

  const handleAceptar = async (id: string) => {
    try {
      await kdsService.aceptarOrden(id);
      toast.success('Orden aceptada en cocina.');
      cargarTablero();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo aceptar la orden.');
    }
  };

  const handleRechazar = async (id: string) => {
    try {
      await kdsService.rechazarOrden(id);
      toast.success('Orden cancelada.');
      cargarTablero();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo cancelar la orden.');
    }
  };

  const handleMarcarLista = async (id: string) => {
    try {
      await kdsService.marcarLista(id);
      toast.success('¡Platillos marcados como LISTOS!');
      cargarTablero();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo marcar como lista.');
    }
  };

  const pendientes = ordenes.filter((o) => o.estado === 'PENDIENTE_ACEPTACION');
  const activas = ordenes.filter((o) => o.estado === 'ACEPTADO' || o.estado === 'EN_PREPARACION');
  const standby = ordenes.filter((o) => o.estado === 'STANDBY');

  return (
    <AppLayout
      dark
      titulo="Monitor de Cocina KDS"
      subtitulo="Capacidad 10 activas + 10 STANDBY · Actualización en vivo"
      acciones={
        <>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <Radio className="w-3.5 h-3.5 animate-pulse" /> /topic/kds
          </span>
          <span
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${
              activas.length >= LIMITE_ACTIVAS
                ? 'bg-red-500/20 border-red-500/50 text-red-300'
                : 'bg-zinc-900 border-zinc-700 text-zinc-200'
            }`}
          >
            Activas: {activas.length} / {LIMITE_ACTIVAS}
          </span>
          <span
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${
              standby.length >= LIMITE_STANDBY
                ? 'bg-red-500/20 border-red-500/50 text-red-300'
                : 'bg-zinc-900 border-zinc-700 text-zinc-200'
            }`}
          >
            STANDBY: {standby.length} / {LIMITE_STANDBY}
          </span>
          <button
            type="button"
            onClick={cargarTablero}
            className="px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Actualizar
          </button>
        </>
      }
    >
      <div className="space-y-8">
        {/* Pendientes de aceptación */}
        {pendientes.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-800">
              <Clock className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-amber-300">
                Pendientes de Aceptación ({pendientes.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {pendientes.map((ord) => {
                const seg = calcularSegundosRestantes(ord.limiteAceptacion);
                const critico = seg < 60;
                return (
                  <article
                    key={ord.id}
                    className="bg-zinc-900 rounded-2xl border border-zinc-800 border-t-4 border-t-amber-500 p-5 shadow-xl flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-lg font-extrabold text-white">
                          #{ord.id.slice(0, 6).toUpperCase()}
                        </span>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-800 text-amber-300">
                          {ord.tipoPedido}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mb-3">
                        {ord.numeroMesa ? `Mesa #${ord.numeroMesa}` : ord.direccionTexto} · {ord.clienteNombre}
                      </p>

                      <div
                        className={`px-3 py-2 rounded-xl border text-center text-xs font-bold mb-4 ${
                          critico
                            ? 'bg-red-500/20 border-red-500/50 text-red-300 animate-pulse'
                            : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        }`}
                      >
                        Límite para aceptar: {formatearSegundos(seg)}
                      </div>

                      <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
                        {ord.detalles.map((d) => (
                          <li key={d.id} className="py-2 text-sm text-zinc-100">
                            <span className="font-bold text-amber-400 mr-1.5">{d.cantidad}x</span>
                            {d.nombrePlatillo}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleAceptar(ord.id)}
                        className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Aceptar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRechazar(ord.id)}
                        className="py-2.5 rounded-xl bg-red-500/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" /> Cancelar
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* En preparación / Aceptadas */}
        <section>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-800">
            <Flame className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-emerald-300">
              En Cocina ({activas.length} / {LIMITE_ACTIVAS})
            </h2>
          </div>

          {activas.length === 0 ? (
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-500">
              No hay órdenes en preparación en este momento.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {activas.map((ord) => (
                <article
                  key={ord.id}
                  className="bg-zinc-900 rounded-2xl border border-zinc-800 border-t-4 border-t-emerald-500 p-5 shadow-xl flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-lg font-extrabold text-white">
                        #{ord.id.slice(0, 6).toUpperCase()}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                        {ord.estado.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-3">
                      {ord.numeroMesa ? `Mesa #${ord.numeroMesa}` : ord.direccionTexto} · {ord.clienteNombre}
                    </p>
                    <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
                      {ord.detalles.map((d) => (
                        <li key={d.id} className="py-2 text-sm text-zinc-100">
                          <span className="font-bold text-emerald-400 mr-1.5">{d.cantidad}x</span>
                          {d.nombrePlatillo}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleMarcarLista(ord.id)}
                    className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCheck className="w-4 h-4" /> Marcar Platillos Listos
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Cola STANDBY */}
        <section>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-800">
            <h2 className="text-base font-bold text-violet-300">
              Cola STANDBY FIFO ({standby.length} / {LIMITE_STANDBY})
            </h2>
          </div>

          {standby.length === 0 ? (
            <p className="text-sm text-zinc-500">No hay órdenes esperando turno en la cola FIFO.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {standby.map((ord, idx) => (
                <article
                  key={ord.id}
                  className="bg-zinc-900 rounded-2xl border border-zinc-800 border-t-4 border-t-violet-500 p-5 shadow-xl"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-base font-extrabold text-white">
                      #{idx + 1} · {ord.id.slice(0, 6).toUpperCase()}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300">
                      STANDBY
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mb-3">
                    {ord.numeroMesa ? `Mesa #${ord.numeroMesa}` : ord.direccionTexto}
                  </p>
                  <ul className="divide-y divide-zinc-800 border-t border-zinc-800">
                    {ord.detalles.map((d) => (
                      <li key={d.id} className="py-1.5 text-sm text-zinc-200">
                        <span className="font-bold text-violet-400 mr-1.5">{d.cantidad}x</span>
                        {d.nombrePlatillo}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
};