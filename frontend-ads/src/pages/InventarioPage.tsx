import { useEffect, useState, type FormEvent } from 'react';
import { Package, AlertTriangle, CheckCircle2, Plus, Send, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { kdsService, menuService } from '../services/restauranteService';
import type {
  CategoriaEspecial,
  Ingrediente,
  Platillo,
  PropuestaMenuResponse,
  TipoAccionPropuesta,
  TurnoMenu,
} from '../types/restaurante.types';

export const InventarioPage = () => {
  const rol = localStorage.getItem('rol');
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);
  const [propuestas, setPropuestas] = useState<PropuestaMenuResponse[]>([]);
  const [platillos, setPlatillos] = useState<Platillo[]>([]);

  // Propuesta de menú
  const [tipoAccion, setTipoAccion] = useState<TipoAccionPropuesta>('ANADIR_PLATILLO');
  const [platilloObjetivoId, setPlatilloObjetivoId] = useState('');
  const [nombrePlatillo, setNombrePlatillo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precioSugerido, setPrecioSugerido] = useState('150');
  const [turno, setTurno] = useState<TurnoMenu>('COMIDA');
  const [categoria, setCategoria] = useState<CategoriaEspecial>('ESTANDAR');
  const [enviandoProp, setEnviandoProp] = useState(false);

  // Alta de ingrediente (ADMIN)
  const [nuevoIngNombre, setNuevoIngNombre] = useState('');
  const [nuevaExistencia, setNuevaExistencia] = useState('10');
  const [nuevoMinimo, setNuevoMinimo] = useState('3');
  const [creandoIng, setCreandoIng] = useState(false);

  const cargar = async () => {
    try {
      const [respIng, respProp, respMenu] = await Promise.all([
        kdsService.obtenerInventario(),
        kdsService.listarMisPropuestas(),
        menuService.obtenerMenu(),
      ]);
      setIngredientes(respIng.data);
      setPropuestas(respProp.data);
      setPlatillos(respMenu.data);
    } catch {
      toast.error('No se pudo cargar el inventario o las propuestas.');
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleEnviarPropuesta = async (e: FormEvent) => {
    e.preventDefault();
    setEnviandoProp(true);
    try {
      await kdsService.enviarPropuestaMenu({
        tipoAccion,
        platilloObjetivoId: tipoAccion === 'QUITAR_PLATILLO' ? platilloObjetivoId : null,
        nombrePlatillo,
        descripcion,
        precioSugerido: Number(precioSugerido),
        turno,
        categoria,
      });
      toast.success('Propuesta enviada al administrador.');
      setNombrePlatillo('');
      setDescripcion('');
      cargar();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al enviar propuesta.');
    } finally {
      setEnviandoProp(false);
    }
  };

  const handleCrearIngrediente = async (e: FormEvent) => {
    e.preventDefault();
    setCreandoIng(true);
    try {
      await menuService.crearIngrediente({
        nombre: nuevoIngNombre,
        existenciaActual: Number(nuevaExistencia),
        stockMinimo: Number(nuevoMinimo),
      });
      toast.success('Ingrediente registrado.');
      setNuevoIngNombre('');
      cargar();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al registrar ingrediente.');
    } finally {
      setCreandoIng(false);
    }
  };

  const alertasStock = ingredientes.filter(
    (i) => Number(i.existenciaActual) <= Number(i.stockMinimo)
  ).length;

  return (
    <AppLayout
      titulo="Inventario y Propuestas"
      subtitulo="Control de existencias en cocina y solicitudes de cambios al menú"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: Tabla de ingredientes + Alta (ADMIN) */}
        <section className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-500">Total Insumos</p>
                <p className="font-serif text-2xl font-bold text-stone-900">{ingredientes.length}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-500">Stock Bajo</p>
                <p className="font-serif text-2xl font-bold text-red-700">{alertasStock}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100">
              <h2 className="font-bold text-stone-900">Existencias de Cocina</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-6 py-3">Ingrediente</th>
                    <th className="px-4 py-3">Existencia</th>
                    <th className="px-4 py-3">Mínimo</th>
                    <th className="px-6 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {ingredientes.map((ing) => {
                    const bajo = Number(ing.existenciaActual) <= Number(ing.stockMinimo);
                    return (
                      <tr key={ing.id} className="hover:bg-stone-50/70">
                        <td className="px-6 py-3.5 font-semibold text-stone-900">{ing.nombre}</td>
                        <td className="px-4 py-3.5 font-mono text-stone-700">{ing.existenciaActual}</td>
                        <td className="px-4 py-3.5 font-mono text-stone-500">{ing.stockMinimo}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              bajo ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {bajo ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                            {bajo ? 'STOCK BAJO' : 'ÓPTIMO'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {rol === 'ADMIN' && (
            <form
              onSubmit={handleCrearIngrediente}
              className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-4"
            >
              <h3 className="font-bold text-stone-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-orange-600" /> Registrar Nuevo Ingrediente (Admin)
              </h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  placeholder="Nombre del insumo"
                  value={nuevoIngNombre}
                  onChange={(e) => setNuevoIngNombre(e.target.value)}
                  required
                  className="px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
                />
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  placeholder="Existencia actual"
                  value={nuevaExistencia}
                  onChange={(e) => setNuevaExistencia(e.target.value)}
                  required
                  className="px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
                />
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  placeholder="Stock mínimo"
                  value={nuevoMinimo}
                  onChange={(e) => setNuevoMinimo(e.target.value)}
                  required
                  className="px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
                />
              </div>
              <button
                type="submit"
                disabled={creandoIng}
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {creandoIng ? 'Registrando...' : 'Agregar al Inventario'}
              </button>
            </form>
          )}
        </section>

        {/* Columna derecha: Propuestas de menú */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6">
            <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-orange-600" /> Propuesta de Cambio al Menú
            </h2>

            <form onSubmit={handleEnviarPropuesta} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Tipo de acción
                </label>
                <select
                  value={tipoAccion}
                  onChange={(e) => setTipoAccion(e.target.value as TipoAccionPropuesta)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm"
                >
                  <option value="ANADIR_PLATILLO">Añadir platillo</option>
                  <option value="QUITAR_PLATILLO">Quitar platillo</option>
                </select>
              </div>

              {tipoAccion === 'QUITAR_PLATILLO' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Platillo objetivo
                  </label>
                  <select
                    value={platilloObjetivoId}
                    onChange={(e) => setPlatilloObjetivoId(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm"
                  >
                    <option value="">Selecciona un platillo...</option>
                    {platillos.map((p) => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Nombre del platillo
                </label>
                <input
                  value={nombrePlatillo}
                  onChange={(e) => setNombrePlatillo(e.target.value)}
                  required
                  placeholder="Ej. Tacos de rib eye"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Descripción / Justificación
                </label>
                <textarea
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  required
                  placeholder="Explica ingredientes o motivo del cambio..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">Precio</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={precioSugerido}
                    onChange={(e) => setPrecioSugerido(e.target.value)}
                    required
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-stone-50 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">Turno</label>
                  <select
                    value={turno}
                    onChange={(e) => setTurno(e.target.value as TurnoMenu)}
                    className="w-full px-2 py-2 rounded-xl border border-stone-300 bg-stone-50 text-xs"
                  >
                    <option value="DESAYUNO">DESAYUNO</option>
                    <option value="COMIDA">COMIDA</option>
                    <option value="CENA">CENA</option>
                    <option value="GENERAL">GENERAL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">Categoría</label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value as CategoriaEspecial)}
                    className="w-full px-2 py-2 rounded-xl border border-stone-300 bg-stone-50 text-xs"
                  >
                    <option value="ESTANDAR">ESTANDAR</option>
                    <option value="INFANTIL">INFANTIL</option>
                    <option value="VEGETARIANO">VEGETARIANO</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={enviandoProp}
                className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" /> {enviandoProp ? 'Enviando...' : 'Enviar Propuesta'}
              </button>
            </form>
          </div>

          {propuestas.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-3">
              <h3 className="font-bold text-stone-900 text-sm">Mis Propuestas Enviadas ({propuestas.length})</h3>
              {propuestas.map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/70">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-stone-900">{p.nombrePlatillo}</strong>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {p.estado}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">{p.descripcion}</p>
                  <p className="text-[11px] text-stone-400 mt-1.5">
                    {p.tipoAccion} · {p.turno} · ${Number(p.precioSugerido).toFixed(2)} MXN
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </AppLayout>
  );
};