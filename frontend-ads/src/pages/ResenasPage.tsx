import { useEffect, useState, type FormEvent } from 'react';
import { Star, MessageSquarePlus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { resenasService } from '../services/restauranteService';
import type { ResenaResponse } from '../types/restaurante.types';

const SelectorEstrellas = ({
  valor,
  onChange,
  label,
}: {
  valor: number;
  onChange: (n: number) => void;
  label: string;
}) => (
  <div>
    <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
      {label} ({valor}/5)
    </span>
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="p-1 cursor-pointer transition-transform hover:scale-110"
        >
          <Star
            className={`w-6 h-6 ${
              n <= valor ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
            }`}
          />
        </button>
      ))}
    </div>
  </div>
);

export default function ResenasPage() {
  const rol = localStorage.getItem('rol') || 'CLIENTE';
  const puedeCrear = rol === 'CLIENTE' || rol === 'ADMIN';

  const [todas, setTodas] = useState<ResenaResponse[]>([]);
  const [mias, setMias] = useState<ResenaResponse[]>([]);
  const [tab, setTab] = useState<'TODAS' | 'MIAS'>('TODAS');
  const [estrellasServicio, setEstrellasServicio] = useState(5);
  const [estrellasProducto, setEstrellasProducto] = useState(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = async () => {
    try {
      const respTodas = await resenasService.listarTodas();
      setTodas(respTodas.data);
      if (puedeCrear) {
        const respMias = await resenasService.listarMias();
        setMias(respMias.data);
      }
    } catch {
      toast.error('No se pudieron cargar las reseñas.');
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCrear = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await resenasService.crear({
        estrellasServicio,
        estrellasProducto,
        comentario,
        origenPlataforma: 'WEB',
      });
      toast.success('¡Gracias por tu reseña!');
      setComentario('');
      setEstrellasServicio(5);
      setEstrellasProducto(5);
      cargar();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al publicar reseña.');
    } finally {
      setEnviando(false);
    }
  };

  const promServicio =
    todas.length > 0
      ? (todas.reduce((acc, r) => acc + r.estrellasServicio, 0) / todas.length).toFixed(1)
      : '—';
  const promProducto =
    todas.length > 0
      ? (todas.reduce((acc, r) => acc + r.estrellasProducto, 0) / todas.length).toFixed(1)
      : '—';

  const listaVisible = tab === 'MIAS' ? mias : todas;

  return (
    <AppLayout
      titulo="Reseñas y Calificaciones"
      subtitulo="Opiniones reales sobre servicio y platillos"
    >
      {/* Resumen de calificaciones */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">Total de reseñas</span>
          <p className="font-serif text-3xl font-bold text-stone-900 mt-1">{todas.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">Promedio Servicio</span>
          <p className="font-serif text-3xl font-bold text-amber-600 mt-1 flex items-center gap-1.5">
            {promServicio} <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">Promedio Producto</span>
          <p className="font-serif text-3xl font-bold text-orange-600 mt-1 flex items-center gap-1.5">
            {promProducto} <Star className="w-6 h-6 fill-orange-400 text-orange-400" />
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {puedeCrear && (
          <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <MessageSquarePlus className="w-4 h-4" />
              </div>
              <h2 className="font-bold text-stone-900">Escribir Reseña</h2>
            </div>

            <form onSubmit={handleCrear} className="space-y-4">
              <SelectorEstrellas
                label="Calidad del servicio"
                valor={estrellasServicio}
                onChange={setEstrellasServicio}
              />
              <SelectorEstrellas
                label="Calidad de los platillos"
                valor={estrellasProducto}
                onChange={setEstrellasProducto}
              />
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Comentario
                </label>
                <textarea
                  rows={4}
                  placeholder="Cuéntanos qué te pareció tu experiencia..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
                />
              </div>

              <button
                type="submit"
                disabled={enviando}
                className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" /> {enviando ? 'Publicando...' : 'Publicar Reseña'}
              </button>
            </form>
          </section>
        )}

        <section className={`${puedeCrear ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
          {puedeCrear && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTab('TODAS')}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                  tab === 'TODAS' ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600'
                }`}
              >
                Todas ({todas.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('MIAS')}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                  tab === 'MIAS' ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600'
                }`}
              >
                Mis reseñas ({mias.length})
              </button>
            </div>
          )}

          {listaVisible.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
              No hay reseñas para mostrar todavía.
            </div>
          ) : (
            listaVisible.map((r) => (
              <article key={r.id} className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-bold text-stone-900 text-sm">{r.clienteNombre}</p>
                    <p className="text-[11px] text-stone-400">
                      {r.origenPlataforma} · {r.creadoEn ? r.creadoEn.slice(0, 10) : ''}
                    </p>
                  </div>
                  <div className="flex gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700">
                      Servicio {r.estrellasServicio}★
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700">
                      Comida {r.estrellasProducto}★
                    </span>
                  </div>
                </div>
                <p className="text-sm text-stone-600 leading-relaxed">{r.comentario}</p>
              </article>
            ))
          )}
        </section>
      </div>
    </AppLayout>
  );
}