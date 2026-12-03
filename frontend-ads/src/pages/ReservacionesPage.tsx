import { useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, Users, Clock, RefreshCw, XCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { reservacionesService } from '../services/restauranteService';
import type { EstadoReservacion, Mesa, ReservacionResponse } from '../types/restaurante.types';

const formatearLocalDateTime = (valor: string) => (valor.length === 16 ? `${valor}:00` : valor);

const estiloEstado = (estado: EstadoReservacion) => {
  if (estado === 'CONFIRMADA') return 'bg-emerald-100 text-emerald-800';
  if (estado === 'EN_CURSO') return 'bg-sky-100 text-sky-800';
  return 'bg-red-100 text-red-700';
};

export const ReservacionesPage = () => {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [reservaciones, setReservaciones] = useState<ReservacionResponse[]>([]);
  const [mesaId, setMesaId] = useState('');
  const [fechaHoraCita, setFechaHoraCita] = useState('');
  const [numPersonas, setNumPersonas] = useState(2);
  const [nuevaFechaPorId, setNuevaFechaPorId] = useState<Record<string, string>>({});
  const [creando, setCreando] = useState(false);

  const cargar = async () => {
    try {
      const [respMesas, respRes] = await Promise.all([
        reservacionesService.listarMesas(),
        reservacionesService.listarMias(),
      ]);
      setMesas(respMesas.data);
      setReservaciones(respRes.data);
      if (respMesas.data.length > 0 && !mesaId) {
        setMesaId(respMesas.data[0].id);
      }
    } catch {
      toast.error('No se pudieron cargar mesas o reservaciones.');
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCrear = async (e: FormEvent) => {
    e.preventDefault();
    setCreando(true);
    try {
      await reservacionesService.crear({
        mesaId,
        fechaHoraCita: formatearLocalDateTime(fechaHoraCita),
        numPersonas: Number(numPersonas),
      });
      toast.success('Reservación confirmada.');
      setFechaHoraCita('');
      cargar();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Verifica que la fecha sea futura y la capacidad de la mesa.');
    } finally {
      setCreando(false);
    }
  };

  const handleReagendar = async (id: string) => {
    const nueva = nuevaFechaPorId[id];
    if (!nueva) {
      toast.warning('Elige la nueva fecha y hora.');
      return;
    }
    try {
      await reservacionesService.reagendar(id, {
        nuevaFechaHoraCita: formatearLocalDateTime(nueva),
      });
      toast.success('Reservación reagendada.');
      cargar();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo reagendar.');
    }
  };

  const handleCancelar = async (id: string) => {
    try {
      await reservacionesService.cancelar(id);
      toast.success('Reservación cancelada.');
      cargar();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo cancelar.');
    }
  };

  return (
    <AppLayout
      titulo="Reservaciones"
      subtitulo="Reserva tu mesa en salón con tolerancia de 15 minutos"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Formulario */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
              <CalendarDays className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900">Nueva Reservación</h2>
              <p className="text-xs text-stone-500">Selecciona mesa y horario</p>
            </div>
          </div>

          <form onSubmit={handleCrear} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Mesa disponible
              </label>
              <select
                value={mesaId}
                onChange={(e) => setMesaId(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
              >
                {mesas.map((m) => (
                  <option key={m.id} value={m.id}>
                    Mesa #{m.numeroMesa} · Capacidad {m.capacidad} personas ({m.estado})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Fecha y hora de la cita
              </label>
              <input
                type="datetime-local"
                value={fechaHoraCita}
                onChange={(e) => setFechaHoraCita(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Número de comensales
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={1}
                  value={numPersonas}
                  onChange={(e) => setNumPersonas(Math.max(1, Number(e.target.value)))}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creando}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold text-sm shadow-md shadow-orange-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              {creando ? 'Confirmando...' : 'Confirmar Reservación'}
            </button>
          </form>
        </section>

        {/* Lista de reservaciones */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-xl font-bold text-stone-900">Mis Reservaciones</h2>

          {reservaciones.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
              No tienes reservaciones registradas todavía.
            </div>
          ) : (
            reservaciones.map((res) => (
              <article
                key={res.id}
                className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-stone-900 text-base">Mesa #{res.numeroMesa}</h3>
                    <p className="text-xs text-stone-500 flex items-center gap-3 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-orange-600" />
                        {res.fechaHoraCita.replace('T', ' ')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-orange-600" />
                        {res.numPersonas} personas
                      </span>
                    </p>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${estiloEstado(res.estado)}`}>
                    {res.estado.replaceAll('_', ' ')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone-600 bg-stone-50 px-3.5 py-2.5 rounded-xl">
                  <span>Anticipo: <strong>${Number(res.anticipoPagado).toFixed(2)} MXN</strong></span>
                  <span>Tolerancia hasta: <strong>{res.fechaHoraTolerancia.slice(11, 16)}</strong></span>
                  {res.folioCancelacion && <span>Folio cancelación: <strong>{res.folioCancelacion}</strong></span>}
                  {res.montoReembolso !== null && (
                    <span>Reembolso: <strong>${Number(res.montoReembolso).toFixed(2)}</strong></span>
                  )}
                </div>

                {res.estado === 'CONFIRMADA' && (
                  <div className="pt-2 flex flex-col sm:flex-row gap-2">
                    {!res.reagendada && (
                      <div className="flex-1 flex gap-2">
                        <input
                          type="datetime-local"
                          value={nuevaFechaPorId[res.id] || ''}
                          onChange={(e) => setNuevaFechaPorId({ ...nuevaFechaPorId, [res.id]: e.target.value })}
                          className="flex-1 px-3 py-2 rounded-xl border border-stone-300 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleReagendar(res.id)}
                          className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Reagendar
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCancelar(res.id)}
                      className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancelar
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    </AppLayout>
  );
};