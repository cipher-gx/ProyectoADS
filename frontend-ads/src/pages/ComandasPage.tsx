import { useEffect, useState, type FormEvent } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Pencil,
  X,
  XCircle,
  ReceiptText,
  Users,
  Radio,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { menuService, mesasService, pedidosService } from '../services/restauranteService';
import { crearClienteWebSocket } from '../services/websocketService';
import type { Mesa, MetodoPago, PedidoResponse, Platillo } from '../types/restaurante.types';

export const ComandasPage = () => {
  const [comandas, setComandas] = useState<PedidoResponse[]>([]);
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [platillos, setPlatillos] = useState<Platillo[]>([]);

  // Modal Nueva Comanda
  const [modalCrear, setModalCrear] = useState(false);
  const [mesaId, setMesaId] = useState('');
  const [platilloId, setPlatilloId] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [itemsNuevos, setItemsNuevos] = useState<{ platilloId: string; nombre: string; precio: number; cantidad: number }[]>([]);
  const [enviando, setEnviando] = useState(false);

  // Modal Modificar Comanda (PUT /api/pedidos/{pedidoId})
  const [comandaEditando, setComandaEditando] = useState<PedidoResponse | null>(null);
  const [itemsEdit, setItemsEdit] = useState<{ platilloId: string; nombre: string; cantidad: number }[]>([]);
  const [platilloExtraEdit, setPlatilloExtraEdit] = useState('');
  const [guardandoEdit, setGuardandoEdit] = useState(false);

  // Controles de pago por comanda
  const [divisiones, setDivisiones] = useState<Record<string, number>>({});
  const [metodoPago, setMetodoPago] = useState<Record<string, MetodoPago>>({});

  const cargarTodo = async () => {
    try {
      const [respCmd, respMesas, respMenu] = await Promise.all([
        mesasService.listarComandas(),
        mesasService.listarMesas(),
        menuService.obtenerMenu(),
      ]);
      setComandas(respCmd.data);
      setMesas(respMesas.data);
      setPlatillos(respMenu.data);
      if (respMesas.data.length > 0 && !mesaId) setMesaId(respMesas.data[0].id);
      if (respMenu.data.length > 0 && !platilloId) {
        setPlatilloId(respMenu.data[0].id);
        setPlatilloExtraEdit(respMenu.data[0].id);
      }
    } catch {
      toast.error('No se pudieron cargar las comandas, mesas o menú.');
    }
  };

  useEffect(() => {
    cargarTodo();
    const client = crearClienteWebSocket('/topic/kds', () => {
      cargarTodo();
    });
    return () => {
      client.deactivate();
    };
  }, []);

  const agregarItemNuevo = () => {
    const plat = platillos.find((p) => p.id === platilloId);
    if (!plat) return;
    setItemsNuevos((prev) => {
      const existe = prev.find((i) => i.platilloId === plat.id);
      if (existe) {
        return prev.map((i) => (i.platilloId === plat.id ? { ...i, cantidad: i.cantidad + cantidad } : i));
      }
      return [...prev, { platilloId: plat.id, nombre: plat.nombre, precio: Number(plat.precio), cantidad }];
    });
    setCantidad(1);
  };

  const handleCrearComanda = async (e: FormEvent) => {
    e.preventDefault();
    if (itemsNuevos.length === 0) {
      toast.warning('Agrega al menos un platillo a la comanda.');
      return;
    }
    setEnviando(true);
    try {
      await mesasService.crearComanda({
        tipoPedido: 'MESA',
        mesaId,
        detalles: itemsNuevos.map((i) => ({ platilloId: i.platilloId, cantidad: i.cantidad })),
      });
      toast.success('Comanda enviada a cocina.');
      setItemsNuevos([]);
      setModalCrear(false);
      cargarTodo();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al crear comanda.');
    } finally {
      setEnviando(false);
    }
  };

  const abrirModalEditar = (cmd: PedidoResponse) => {
    setComandaEditando(cmd);
    setItemsEdit(
      cmd.detalles.map((d) => ({
        platilloId: d.platilloId,
        nombre: d.nombrePlatillo,
        cantidad: d.cantidad,
      }))
    );
  };

  const cambiarCantEdit = (id: string, delta: number) => {
    setItemsEdit((prev) =>
      prev
        .map((i) => (i.platilloId === id ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0)
    );
  };

  const agregarPlatilloEdit = () => {
    const plat = platillos.find((p) => p.id === platilloExtraEdit);
    if (!plat) return;
    setItemsEdit((prev) => {
      const existe = prev.find((i) => i.platilloId === plat.id);
      if (existe) return prev.map((i) => (i.platilloId === plat.id ? { ...i, cantidad: i.cantidad + 1 } : i));
      return [...prev, { platilloId: plat.id, nombre: plat.nombre, cantidad: 1 }];
    });
  };

  const handleGuardarEdicion = async () => {
    if (!comandaEditando || itemsEdit.length === 0) {
      toast.warning('La comanda debe tener al menos un platillo.');
      return;
    }
    setGuardandoEdit(true);
    try {
      await mesasService.modificarComanda(comandaEditando.id, {
        detalles: itemsEdit.map((i) => ({ platilloId: i.platilloId, cantidad: i.cantidad })),
      });
      toast.success('Comanda actualizada.');
      setComandaEditando(null);
      cargarTodo();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo modificar (ventana de 5 min vencida).');
    } finally {
      setGuardandoEdit(false);
    }
  };

  const handleCerrarCuenta = async (pedidoId: string) => {
    try {
      await mesasService.cerrarCuenta(pedidoId, {
        metodoPago: metodoPago[pedidoId] || 'EFECTIVO',
        propinaRepartidor: 0,
        solicitaFactura: false,
        divisionesCuenta: Number(divisiones[pedidoId] || 1),
      });
      toast.success('Cuenta cobrada y cerrada.');
      cargarTodo();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al cerrar la cuenta.');
    }
  };

  const handleCancelar = async (pedidoId: string) => {
    try {
      await pedidosService.cancelarPedido(pedidoId);
      toast.success('Comanda cancelada.');
      cargarTodo();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo cancelar.');
    }
  };

  return (
    <AppLayout
      titulo="Comandas de Salón"
      subtitulo="Levanta órdenes en mesa, modifica dentro de 5 min y divide cuentas"
      acciones={
        <>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <Radio className="w-3.5 h-3.5 animate-pulse" /> Sincronizado
          </span>
          <button
            type="button"
            onClick={() => setModalCrear(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white text-xs font-bold shadow-md shadow-orange-600/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Nueva Comanda
          </button>
        </>
      }
    >
      {comandas.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-14 text-center max-w-lg mx-auto">
          <ReceiptText className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h2 className="font-serif text-xl font-bold text-stone-900">Sin comandas activas</h2>
          <p className="text-sm text-stone-500 mt-1 mb-5">
            Crea una nueva comanda para enviar platillos directamente al tablero KDS de cocina.
          </p>
          <button
            type="button"
            onClick={() => setModalCrear(true)}
            className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer"
          >
            + Levantar Comanda
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {comandas.map((cmd) => {
            const numDiv = Number(divisiones[cmd.id] || 1);
            const porPersona = Number(cmd.total) / numDiv;
            const puedeEditar =
  Boolean(cmd.aceptadoEn) &&
  !cmd.pagado &&
  ['ACEPTADO', 'EN_PREPARACION', 'STANDBY'].includes(cmd.estado);

            return (
              <article
                key={cmd.id}
                className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-bold text-stone-900 text-base">
                        {cmd.numeroMesa ? `Mesa #${cmd.numeroMesa}` : 'Pedido Domicilio'}
                      </h3>
                      <p className="text-xs font-mono text-stone-400">
                        #{cmd.id.slice(0, 8).toUpperCase()} · {cmd.clienteNombre}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                      {cmd.estado.replaceAll('_', ' ')}
                    </span>
                  </div>

                  <ul className="divide-y divide-stone-100 border-y border-stone-100 text-sm my-3">
                    {cmd.detalles.map((d) => (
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

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Total ({cmd.pagado ? 'PAGADO' : 'ABIERTO'})
                    </span>
                    <span className="text-xl font-extrabold text-orange-700">
                      ${Number(cmd.total).toFixed(2)} MXN
                    </span>
                  </div>
                </div>

                {!cmd.pagado && cmd.estado !== 'CANCELADO' && (
                  <div className="space-y-2.5 pt-3 border-t border-stone-100">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={metodoPago[cmd.id] || 'EFECTIVO'}
                        onChange={(e) => setMetodoPago({ ...metodoPago, [cmd.id]: e.target.value as MetodoPago })}
                        className="px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 text-xs font-semibold"
                      >
                        <option value="EFECTIVO">Efectivo</option>
                        <option value="TARJETA">Tarjeta</option>
                      </select>
                      <div className="relative">
                        <Users className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="number"
                          min={1}
                          value={numDiv}
                          onChange={(e) => setDivisiones({ ...divisiones, [cmd.id]: Math.max(1, Number(e.target.value)) })}
                          title="Dividir cuenta entre"
                          className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-stone-300 bg-stone-50 text-xs font-semibold"
                        />
                      </div>
                    </div>

                    {numDiv > 1 && (
                      <div className="px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-800 flex justify-between">
                        <span>División ({numDiv} personas):</span>
                        <strong>${porPersona.toFixed(2)} c/u</strong>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCerrarCuenta(cmd.id)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4" /> Cobrar y Cerrar Cuenta
                    </button>

                    <div className="flex gap-2">
                      {puedeEditar && (
                        <button
                          type="button"
                          onClick={() => abrirModalEditar(cmd)}
                          className="flex-1 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Modificar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCancelar(cmd.id)}
                        className="flex-1 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Modal: Nueva Comanda */}
      {modalCrear && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-stone-900">Nueva Comanda en Mesa</h3>
              <button
                type="button"
                onClick={() => setModalCrear(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCrearComanda} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Seleccionar Mesa
                </label>
                <select
                  value={mesaId}
                  onChange={(e) => setMesaId(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                >
                  {mesas.map((m) => (
                    <option key={m.id} value={m.id}>
                      Mesa #{m.numeroMesa} (Cap. {m.capacidad}) — {m.estado}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Añadir Platillos
                </label>
                <div className="flex gap-2">
                  <select
                    value={platilloId}
                    onChange={(e) => setPlatilloId(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-stone-300 text-xs"
                  >
                    {platillos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} — ${Number(p.precio).toFixed(2)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={cantidad}
                    onChange={(e) => setCantidad(Math.max(1, Number(e.target.value)))}
                    className="w-16 px-2.5 py-2 rounded-xl border border-stone-300 text-xs text-center font-bold"
                  />
                  <button
                    type="button"
                    onClick={agregarItemNuevo}
                    className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Añadir
                  </button>
                </div>
              </div>

              {itemsNuevos.length > 0 && (
                <ul className="divide-y divide-stone-100 bg-stone-50 rounded-xl p-3 max-h-48 overflow-y-auto">
                  {itemsNuevos.map((it) => (
                    <li key={it.platilloId} className="py-1.5 flex items-center justify-between text-xs">
                      <span>
                        <strong>{it.cantidad}x</strong> {it.nombre} (${(it.precio * it.cantidad).toFixed(2)})
                      </span>
                      <button
                        type="button"
                        onClick={() => setItemsNuevos((prev) => prev.filter((x) => x.platilloId !== it.platilloId))}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalCrear(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {enviando ? 'Enviando...' : 'Enviar a Cocina'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Modificar Comanda */}
      {comandaEditando && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-stone-900">
                Editar Comanda #{comandaEditando.id.slice(0, 6).toUpperCase()}
              </h3>
              <button
                type="button"
                onClick={() => setComandaEditando(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer"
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

            <div className="flex gap-2">
              <select
                value={platilloExtraEdit}
                onChange={(e) => setPlatilloExtraEdit(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-stone-300 text-xs"
              >
                {platillos.map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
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

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setComandaEditando(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                disabled={guardandoEdit}
                onClick={handleGuardarEdicion}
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