import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Radio,
  CreditCard,
  XCircle,
  Pencil,
  CheckCircle2,
  Clock,
  ChefHat,
  Truck,
  Plus,
  Minus,
  X,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { direccionesService, menuService, pedidosService } from '../services/restauranteService';
import { crearClienteWebSocket } from '../services/websocketService';
import type {
  DireccionResponse,
  EstadoPedido,
  MetodoPago,
  PedidoResponse,
  Platillo,
} from '../types/restaurante.types';

const PASOS_PEDIDO = [
  { label: 'Recibido', icon: Clock },
  { label: 'Cocina', icon: ChefHat },
  { label: 'Listo / Camino', icon: Truck },
  { label: 'Entregado', icon: CheckCircle2 },
];

const indicePaso = (estado: EstadoPedido): number => {
  switch (estado) {
    case 'PENDIENTE_ACEPTACION':
      return 0;
    case 'ACEPTADO':
    case 'STANDBY':
    case 'EN_PREPARACION':
      return 1;
    case 'LISTO':
    case 'EN_CAMINO':
      return 2;
    case 'ENTREGADO':
      return 3;
    default:
      return -1;
  }
};

const badgeEstado = (estado: EstadoPedido) => {
  if (estado === 'CANCELADO') return 'bg-red-100 text-red-700';
  if (estado === 'ENTREGADO') return 'bg-emerald-100 text-emerald-700';
  if (estado === 'LISTO' || estado === 'EN_CAMINO') return 'bg-violet-100 text-violet-700';
  if (estado === 'EN_PREPARACION' || estado === 'ACEPTADO') return 'bg-sky-100 text-sky-700';
  return 'bg-amber-100 text-amber-800';
};

export const PedidosPage = () => {
  const [pedidos, setPedidos] = useState<PedidoResponse[]>(() =>
    JSON.parse(localStorage.getItem('mis_pedidos_recientes') || '[]')
  );
  const [metodoPago, setMetodoPago] = useState<Record<string, MetodoPago>>({});
  const [propina, setPropina] = useState<Record<string, number>>({});
  const [rfc, setRfc] = useState<Record<string, string>>({});

  // Estado del Modal de Modificación (PUT /api/pedidos/{pedidoId})
  const [pedidoEditando, setPedidoEditando] = useState<PedidoResponse | null>(null);
  const [itemsEdit, setItemsEdit] = useState<{ platilloId: string; nombre: string; cantidad: number }[]>([]);
  const [direccionEditId, setDireccionEditId] = useState('');
  const [menuDisponible, setMenuDisponible] = useState<Platillo[]>([]);
  const [direcciones, setDirecciones] = useState<DireccionResponse[]>([]);
  const [platilloExtraId, setPlatilloExtraId] = useState('');
  const [guardandoEdit, setGuardandoEdit] = useState(false);

  const actualizarLista = (lista: PedidoResponse[]) => {
    setPedidos(lista);
    localStorage.setItem('mis_pedidos_recientes', JSON.stringify(lista));
  };

  useEffect(() => {
    const clientes = pedidos
      .filter((p) => p.estado !== 'ENTREGADO' && p.estado !== 'CANCELADO')
      .map((p) =>
        crearClienteWebSocket(`/topic/pedidos/${p.id}`, (evento) => {
          if (evento?.pedidoId && evento?.estado) {
            toast.info(`Pedido #${String(evento.pedidoId).slice(0, 6).toUpperCase()}: ${evento.estado}`);
            setPedidos((prev) => {
              const nueva = prev.map((item) =>
                item.id === evento.pedidoId ? { ...item, estado: evento.estado } : item
              );
              localStorage.setItem('mis_pedidos_recientes', JSON.stringify(nueva));
              return nueva;
            });
          }
        })
      );

    return () => {
      clientes.forEach((c) => c.deactivate());
    };
  }, [pedidos.length]);

  const abrirModalModificar = async (ped: PedidoResponse) => {
    setPedidoEditando(ped);
    setItemsEdit(
      ped.detalles.map((d) => ({
        platilloId: d.platilloId,
        nombre: d.nombrePlatillo,
        cantidad: d.cantidad,
      }))
    );
    setDireccionEditId('');
    try {
      const [respMenu, respDir] = await Promise.all([
        menuService.obtenerMenu(),
        direccionesService.listar(),
      ]);
      setMenuDisponible(respMenu.data);
      setDirecciones(respDir.data);
      if (respMenu.data.length > 0) setPlatilloExtraId(respMenu.data[0].id);
    } catch {
      toast.error('No se pudieron cargar opciones del menú para editar.');
    }
  };

  const cambiarCantEdit = (platilloId: string, delta: number) => {
    setItemsEdit((prev) =>
      prev
        .map((i) => (i.platilloId === platilloId ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0)
    );
  };

  const agregarPlatilloEdit = () => {
    const p = menuDisponible.find((m) => m.id === platilloExtraId);
    if (!p) return;
    setItemsEdit((prev) => {
      const existe = prev.find((i) => i.platilloId === p.id);
      if (existe) {
        return prev.map((i) => (i.platilloId === p.id ? { ...i, cantidad: i.cantidad + 1 } : i));
      }
      return [...prev, { platilloId: p.id, nombre: p.nombre, cantidad: 1 }];
    });
  };

  const handleGuardarModificacion = async () => {
    if (!pedidoEditando || itemsEdit.length === 0) {
      toast.error('El pedido debe tener al menos un platillo.');
      return;
    }
    setGuardandoEdit(true);
    try {
      const { data } = await pedidosService.modificarPedido(pedidoEditando.id, {
        detalles: itemsEdit.map((i) => ({ platilloId: i.platilloId, cantidad: i.cantidad })),
        direccionId: direccionEditId || undefined,
      });
      actualizarLista(pedidos.map((p) => (p.id === pedidoEditando.id ? data : p)));
      toast.success('Pedido modificado correctamente.');
      setPedidoEditando(null);
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo modificar (verifica la ventana de 5 min).');
    } finally {
      setGuardandoEdit(false);
    }
  };

  const handleCancelar = async (pedidoId: string) => {
    try {
      const { data } = await pedidosService.cancelarPedido(pedidoId);
      actualizarLista(pedidos.map((p) => (p.id === pedidoId ? data : p)));
      toast.success('Pedido cancelado.');
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo cancelar el pedido.');
    }
  };

  const handlePagar = async (pedidoId: string) => {
    const rfcVal = (rfc[pedidoId] || '').trim();
    try {
      const { data } = await pedidosService.procesarPago(pedidoId, {
        metodoPago: metodoPago[pedidoId] || 'TARJETA',
        propinaRepartidor: Number(propina[pedidoId] || 0),
        solicitaFactura: Boolean(rfcVal),
        rfcFacturacion: rfcVal || null,
        divisionesCuenta: 1,
      });
      actualizarLista(pedidos.map((p) => (p.id === pedidoId ? data : p)));
      toast.success(`Pago procesado para #${pedidoId.slice(0, 8).toUpperCase()}.`);
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al procesar el pago.');
    }
  };

  return (
    <AppLayout
      titulo="Seguimiento de Pedidos"
      subtitulo="Actualizaciones automáticas en tiempo real vía WebSocket"
      acciones={
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
          <Radio className="w-3.5 h-3.5 animate-pulse" /> En vivo
        </span>
      }
    >
      {pedidos.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-14 text-center max-w-lg mx-auto">
          <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h2 className="font-serif text-xl font-bold text-stone-900">Aún no tienes pedidos</h2>
          <p className="text-sm text-stone-500 mt-1 mb-5">
            Cuando confirmes un pedido desde el menú aparecerá aquí con seguimiento en vivo.
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold"
          >
            Explorar el Menú
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pedidos.map((ped) => {
            const pasoActual = indicePaso(ped.estado);
            const puedeModificar =
  Boolean(ped.aceptadoEn) &&
  !ped.pagado &&
  ['ACEPTADO', 'EN_PREPARACION', 'STANDBY'].includes(ped.estado);

            return (
              <article
                key={ped.id}
                className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <span className="font-mono text-sm font-bold text-stone-900">
                        #{ped.id.slice(0, 8).toUpperCase()}
                      </span>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {ped.tipoPedido} · {ped.direccionTexto || `Mesa #${ped.numeroMesa}`}
                      </p>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${badgeEstado(ped.estado)}`}>
                      {ped.estado.replaceAll('_', ' ')}
                    </span>
                  </div>

                  {/* Stepper de progreso visual */}
                  {ped.estado !== 'CANCELADO' && (
                    <div className="grid grid-cols-4 gap-2 mb-5 bg-stone-50 p-3 rounded-xl border border-stone-100">
                      {PASOS_PEDIDO.map((paso, idx) => {
                        const Icon = paso.icon;
                        const completado = pasoActual >= idx;
                        return (
                          <div key={paso.label} className="flex flex-col items-center text-center gap-1">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                                completado
                                  ? 'bg-orange-600 text-white shadow-sm'
                                  : 'bg-stone-200 text-stone-400'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <span className={`text-[10px] font-semibold ${completado ? 'text-stone-800' : 'text-stone-400'}`}>
                              {paso.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Lista de platillos */}
                  <ul className="divide-y divide-stone-100 border-y border-stone-100 text-sm mb-4">
                    {ped.detalles.map((d) => (
                      <li key={d.id} className="py-2 flex justify-between">
                        <span className="text-stone-700">
                          <strong className="text-stone-900">{d.cantidad}x</strong> {d.nombrePlatillo}
                        </span>
                        <span className="font-medium text-stone-600">
                          ${(Number(d.precioUnitario) * d.cantidad).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Desglose */}
                  <div className="space-y-1 text-xs text-stone-500">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>${Number(ped.subtotal).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Impuestos y envío</span>
                      <span>${(Number(ped.impuestos) + Number(ped.costoEnvio)).toFixed(2)}</span>
                    </div>
                    {Number(ped.descuentoTotal) > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>Descuento cupones</span>
                        <span>-${Number(ped.descuentoTotal).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-extrabold text-stone-900 pt-2 border-t border-stone-200 mt-2">
                      <span>Total ({ped.pagado ? 'PAGADO' : 'POR PAGAR'})</span>
                      <span className="text-orange-700">${Number(ped.total).toFixed(2)} MXN</span>
                    </div>
                  </div>
                </div>

                {/* Zona de pago y acciones */}
                <div className="space-y-3 pt-2 border-t border-stone-100">
                  {!ped.pagado && ped.estado !== 'CANCELADO' && (
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200/70 space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={metodoPago[ped.id] || 'TARJETA'}
                          onChange={(e) => setMetodoPago({ ...metodoPago, [ped.id]: e.target.value as MetodoPago })}
                          className="px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold"
                        >
                          <option value="TARJETA">Tarjeta</option>
                          <option value="EFECTIVO">Efectivo</option>
                        </select>
                        <input
                          type="number"
                          min={0}
                          placeholder="Propina (MXN)"
                          value={propina[ped.id] ?? ''}
                          onChange={(e) => setPropina({ ...propina, [ped.id]: Number(e.target.value) })}
                          className="px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="RFC (opcional, solo si requieres factura)"
                        value={rfc[ped.id] || ''}
                        onChange={(e) => setRfc({ ...rfc, [ped.id]: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handlePagar(ped.id)}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4" /> Pagar Pedido
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {puedeModificar && (
                      <button
                        type="button"
                        onClick={() => abrirModalModificar(ped)}
                        className="flex-1 py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Modificar (5 min)
                      </button>
                    )}
                    {ped.estado === 'PENDIENTE_ACEPTACION' && (
  <button
    type="button"
    onClick={() => handleCancelar(ped.id)}
    className="flex-1 py-2 px-3 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
  >
    <XCircle className="w-3.5 h-3.5" /> Cancelar
  </button>
)}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Modal para PUT /api/pedidos/{pedidoId} */}
      {pedidoEditando && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-stone-900">
                Modificar Pedido #{pedidoEditando.id.slice(0, 8).toUpperCase()}
              </h3>
              <button
                type="button"
                onClick={() => setPedidoEditando(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto">
              {itemsEdit.map((it) => (
                <div key={it.platilloId} className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="text-sm font-medium text-stone-800">{it.nombre}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cambiarCantEdit(it.platilloId, -1)}
                      className="w-7 h-7 rounded-lg bg-white border border-stone-300 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-bold w-5 text-center">{it.cantidad}</span>
                    <button
                      type="button"
                      onClick={() => cambiarCantEdit(it.platilloId, 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-stone-300 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {menuDisponible.length > 0 && (
              <div className="flex gap-2">
                <select
                  value={platilloExtraId}
                  onChange={(e) => setPlatilloExtraId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-stone-300 text-xs"
                >
                  {menuDisponible.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre} — ${Number(m.precio).toFixed(2)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={agregarPlatilloEdit}
                  className="px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold cursor-pointer"
                >
                  + Añadir
                </button>
              </div>
            )}

            {pedidoEditando.tipoPedido === 'DOMICILIO' && direcciones.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Cambiar dirección (opcional)
                </label>
                <select
                  value={direccionEditId}
                  onChange={(e) => setDireccionEditId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
                >
                  <option value="">Mantener dirección actual</option>
                  {direcciones.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.direccionTexto} ({d.distanciaKm} km)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPedidoEditando(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                disabled={guardandoEdit}
                onClick={handleGuardarModificacion}
                className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {guardandoEdit ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};