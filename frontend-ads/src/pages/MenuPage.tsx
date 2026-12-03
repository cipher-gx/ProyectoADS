import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Tag,
  MapPin,
  Sparkles,
  Utensils,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { direccionesService, menuService, pedidosService } from '../services/restauranteService';
import type { CategoriaEspecial, DireccionResponse, PedidoResponse, Platillo } from '../types/restaurante.types';

interface ItemCarrito {
  platillo: Platillo;
  cantidad: number;
}

const CATEGORIAS: ('TODOS' | CategoriaEspecial)[] = ['TODOS', 'ESTANDAR', 'INFANTIL', 'VEGETARIANO'];

export const MenuPage = () => {
  const navigate = useNavigate();
  const [platillos, setPlatillos] = useState<Platillo[]>([]);
  const [direcciones, setDirecciones] = useState<DireccionResponse[]>([]);
  const [direccionId, setDireccionId] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState<'TODOS' | CategoriaEspecial>('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [codigosCupon, setCodigosCupon] = useState('');
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      try {
        const respMenu = await menuService.obtenerMenu();
        setPlatillos(respMenu.data);
        try {
          const respDir = await direccionesService.listar();
          setDirecciones(respDir.data);
          const principal = respDir.data.find((d: DireccionResponse) => d.esPrincipal) || respDir.data[0];
          if (principal) setDireccionId(principal.id);
        } catch {
          // MESERO/CHEF no tienen permiso sobre /api/direcciones
        }
      } catch {
        toast.error('No se pudo cargar el menú del servidor.');
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const platillosFiltrados = platillos.filter((p) => {
    const coincideCat = categoriaActiva === 'TODOS' || p.categoria === categoriaActiva;
    const texto = busqueda.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      p.nombre.toLowerCase().includes(texto) ||
      p.descripcion.toLowerCase().includes(texto);
    return coincideCat && coincideTexto;
  });

  const agregarAlCarrito = (platillo: Platillo) => {
    setCarrito((prev) => {
      const existe = prev.find((i) => i.platillo.id === platillo.id);
      if (existe) {
        return prev.map((i) =>
          i.platillo.id === platillo.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { platillo, cantidad: 1 }];
    });
    toast.success(`${platillo.nombre} agregado`);
  };

  const cambiarCantidad = (platilloId: string, delta: number) => {
    setCarrito((prev) =>
      prev
        .map((i) => (i.platillo.id === platilloId ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0)
    );
  };

  const subtotalEstimado = carrito.reduce(
    (acc, item) => acc + (Number(item.platillo.precio) + Number(item.platillo.costoExtra || 0)) * item.cantidad,
    0
  );

  const totalPiezas = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const handleConfirmarPedido = async () => {
    if (carrito.length === 0) return;
    if (!direccionId) {
      toast.error('Selecciona o registra primero una dirección de entrega.');
      return;
    }

    setEnviando(true);
    try {
      const { data: pedidoCreado } = await pedidosService.crearPedido({
        tipoPedido: 'DOMICILIO',
        direccionId,
        detalles: carrito.map((i) => ({
          platilloId: i.platillo.id,
          cantidad: i.cantidad,
        })),
      });

      let pedidoFinal: PedidoResponse = pedidoCreado;

      const listaCupones = codigosCupon
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      if (listaCupones.length > 0) {
        try {
          const { data: conCupon } = await pedidosService.aplicarCupones(pedidoCreado.id, listaCupones);
          pedidoFinal = conCupon;
          toast.success('Cupones aplicados al pedido.');
        } catch (err: any) {
          toast.warning(err.response?.data?.mensaje || 'Pedido creado, pero un cupón no fue válido.');
        }
      }

      const guardados: PedidoResponse[] = JSON.parse(localStorage.getItem('mis_pedidos_recientes') || '[]');
      localStorage.setItem('mis_pedidos_recientes', JSON.stringify([pedidoFinal, ...guardados]));

      toast.success(`Pedido #${pedidoFinal.id.slice(0, 8).toUpperCase()} enviado a cocina.`);
      setCarrito([]);
      setCodigosCupon('');
      navigate('/pedidos');
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || err.response?.data?.message || 'Error al crear el pedido.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AppLayout
      titulo="Menú Activo"
      subtitulo="Platillos disponibles según el turno actual del servidor"
    >
      {/* Barra de filtros y búsqueda */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 mb-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoriaActiva(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                categoriaActiva === cat
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar platillo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Catálogo */}
        <section className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {cargando ? (
            [1, 2, 3, 4].map((n) => (
              <div key={n} className="h-56 rounded-2xl bg-stone-200/70 animate-pulse" />
            ))
          ) : platillosFiltrados.length === 0 ? (
            <div className="sm:col-span-2 bg-white rounded-2xl border border-stone-200 p-12 text-center">
              <Utensils className="w-10 h-10 text-stone-300 mx-auto mb-3" />
              <p className="text-stone-600 font-medium">No hay platillos para mostrar en este filtro.</p>
            </div>
          ) : (
            platillosFiltrados.map((p) => (
              <article
                key={p.id}
                className="bg-white rounded-2xl border border-stone-200/80 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Cabecera decorativa con etiquetas */}
                  <div className="h-24 bg-gradient-to-br from-stone-900 via-stone-800 to-orange-950 p-4 flex flex-col justify-between relative">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 backdrop-blur-xs">
                        {p.categoria}
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-black/30 text-stone-200">
                        {p.turno}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.enPromocion2x1 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500 text-white">
                          <Sparkles className="w-3 h-3" /> 2x1
                        </span>
                      )}
                      {Number(p.porcentajePromoGlobal) > 0 && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-orange-500 text-white">
                          -{p.porcentajePromoGlobal}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="font-bold text-stone-900 text-base leading-snug">{p.nombre}</h3>
                      <span className="font-extrabold text-lg text-orange-700 shrink-0">
                        ${Number(p.precio).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-sm text-stone-500 leading-relaxed line-clamp-3">
                      {p.descripcion}
                    </p>
                    {Number(p.costoExtra) > 0 && (
                      <p className="text-xs text-stone-400 mt-2">
                        Costo extra incluido: +${Number(p.costoExtra).toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    disabled={!p.disponible}
                    onClick={() => agregarAlCarrito(p)}
                    className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-orange-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:bg-stone-200 disabled:text-stone-400 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {p.disponible ? 'Agregar al pedido' : 'Agotado'}
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Panel lateral del carrito */}
        <aside className="bg-white rounded-2xl border border-stone-200/80 shadow-md p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-stone-900 text-base">Tu Pedido</h2>
                <p className="text-xs text-stone-500">Entrega a domicilio</p>
              </div>
            </div>
            {totalPiezas > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-xs font-bold">
                {totalPiezas} {totalPiezas === 1 ? 'ítem' : 'ítems'}
              </span>
            )}
          </div>

          {carrito.length === 0 ? (
            <div className="py-10 text-center border-y border-dashed border-stone-200 my-4">
              <ShoppingBag className="w-9 h-9 text-stone-300 mx-auto mb-2" />
              <p className="text-sm text-stone-500">Agrega platillos para comenzar tu orden.</p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-stone-100 max-h-64 overflow-y-auto pr-1 mb-4 border-y border-stone-100">
                {carrito.map((item) => (
                  <li key={item.platillo.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-900 truncate">{item.platillo.nombre}</p>
                      <p className="text-xs text-stone-500">
                        ${(Number(item.platillo.precio) * item.cantidad).toFixed(2)} MXN
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item.platillo.id, -1)}
                        className="w-7 h-7 rounded-lg border border-stone-200 hover:bg-stone-100 flex items-center justify-center text-stone-600 cursor-pointer"
                      >
                        {item.cantidad === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-500" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.cantidad}</span>
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item.platillo.id, 1)}
                        className="w-7 h-7 rounded-lg border border-stone-200 hover:bg-stone-100 flex items-center justify-center text-stone-600 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-600" /> Dirección de entrega
                  </label>
                  {direcciones.length === 0 ? (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      No tienes direcciones registradas.{' '}
                      <Link to="/direcciones" className="font-bold underline">
                        Agregar dirección
                      </Link>
                    </div>
                  ) : (
                    <select
                      value={direccionId}
                      onChange={(e) => setDireccionId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs font-medium focus:bg-white focus:outline-none focus:border-orange-500"
                    >
                      {direcciones.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.direccionTexto} ({d.distanciaKm} km)
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 mb-1.5">
                    <Tag className="w-3.5 h-3.5 text-orange-600" /> Cupones (separados por coma)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. CUMPLE2026, CORREO10"
                    value={codigosCupon}
                    onChange={(e) => setCodigosCupon(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs focus:bg-white focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="pt-3 border-t border-stone-200">
                  <div className="flex items-center justify-between text-sm font-bold text-stone-900">
                    <span>Subtotal estimado</span>
                    <span className="text-lg text-orange-700">${subtotalEstimado.toFixed(2)} MXN</span>
                  </div>
                  <p className="text-[11px] text-stone-400 mt-1">
                    Impuestos, envío y descuentos exactos se calculan al confirmar.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={enviando}
                  onClick={handleConfirmarPedido}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold text-sm shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {enviando ? 'Enviando pedido...' : 'Confirmar Pedido'}
                  {!enviando && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </AppLayout>
  );
};