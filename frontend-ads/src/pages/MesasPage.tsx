import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Radio,
  Users,
  CheckCircle2,
  AlertTriangle,
  ReceiptText,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { reservacionesService } from '../services/restauranteService';
import { crearClienteWebSocket } from '../services/websocketService';
import type { EstadoMesa, Mesa } from '../types/restaurante.types';

const estiloMesa = (estado: EstadoMesa) => {
  switch (estado) {
    case 'DISPONIBLE':
      return {
        borde: 'border-emerald-200 hover:border-emerald-400',
        fondoIcono: 'bg-emerald-100 text-emerald-700',
        badge: 'bg-emerald-100 text-emerald-800',
        punto: 'bg-emerald-500',
      };
    case 'OCUPADA':
      return {
        borde: 'border-red-200 hover:border-red-400',
        fondoIcono: 'bg-red-100 text-red-700',
        badge: 'bg-red-100 text-red-800',
        punto: 'bg-red-500',
      };
    default:
      return {
        borde: 'border-amber-200 hover:border-amber-400',
        fondoIcono: 'bg-amber-100 text-amber-700',
        badge: 'bg-amber-100 text-amber-800',
        punto: 'bg-amber-500',
      };
  }
};

export const MesasPage = () => {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [reservacionIdAccion, setReservacionIdAccion] = useState('');
  const [procesando, setProcesando] = useState(false);

  const cargarMesas = async () => {
    try {
      const { data } = await reservacionesService.listarMesas();
      setMesas(data);
    } catch {
      toast.error('No se pudo cargar el mapa de mesas.');
    }
  };

  useEffect(() => {
    cargarMesas();
    const client = crearClienteWebSocket('/topic/mesas', () => {
      cargarMesas();
    });
    return () => {
      client.deactivate();
    };
  }, []);

  const handleCheckIn = async () => {
    if (!reservacionIdAccion.trim()) {
      toast.warning('Ingresa el UUID de la reservación.');
      return;
    }
    setProcesando(true);
    try {
      await reservacionesService.hacerCheckIn(reservacionIdAccion.trim());
      toast.success('Check-in registrado. Mesa actualizada.');
      setReservacionIdAccion('');
      cargarMesas();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al hacer check-in.');
    } finally {
      setProcesando(false);
    }
  };

  const handleExpirar = async () => {
    if (!reservacionIdAccion.trim()) {
      toast.warning('Ingresa el UUID de la reservación.');
      return;
    }
    setProcesando(true);
    try {
      await reservacionesService.expirar(reservacionIdAccion.trim());
      toast.success('Reservación anulada por retardo y mesa liberada.');
      setReservacionIdAccion('');
      cargarMesas();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Error al expirar la reservación.');
    } finally {
      setProcesando(false);
    }
  };

  const disponibles = mesas.filter((m) => m.estado === 'DISPONIBLE').length;
  const ocupadas = mesas.filter((m) => m.estado === 'OCUPADA').length;
  const reservadas = mesas.filter((m) => m.estado === 'RESERVADA').length;

  return (
    <AppLayout
      titulo="Mapa de Mesas"
      subtitulo="Disponibilidad del salón sincronizada por WebSocket"
      acciones={
        <>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <Radio className="w-3.5 h-3.5 animate-pulse" /> En vivo
          </span>
          <button
            type="button"
            onClick={cargarMesas}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Actualizar
          </button>
        </>
      }
    >
      {/* Resumen rápido de ocupación */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Disponibles</p>
            <p className="font-serif text-3xl font-bold text-emerald-700 mt-0.5">{disponibles}</p>
          </div>
          <span className="w-3 h-3 rounded-full bg-emerald-500" />
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Ocupadas</p>
            <p className="font-serif text-3xl font-bold text-red-700 mt-0.5">{ocupadas}</p>
          </div>
          <span className="w-3 h-3 rounded-full bg-red-500" />
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Reservadas</p>
            <p className="font-serif text-3xl font-bold text-amber-700 mt-0.5">{reservadas}</p>
          </div>
          <span className="w-3 h-3 rounded-full bg-amber-500" />
        </div>
      </div>

      {/* Control de recepción: Check-in / Expirar */}
      <section className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-orange-600" />
          <h2 className="text-sm font-bold text-stone-900">Recepción de Reservaciones (Check-in / Tolerancia)</h2>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            placeholder="Pega el UUID de la reservación..."
            value={reservacionIdAccion}
            onChange={(e) => setReservacionIdAccion(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm font-mono focus:bg-white focus:outline-none focus:border-orange-600"
          />
          <button
            type="button"
            disabled={procesando}
            onClick={handleCheckIn}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" /> Hacer Check-in
          </button>
          <button
            type="button"
            disabled={procesando}
            onClick={handleExpirar}
            className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <AlertTriangle className="w-4 h-4" /> Anular por retardo
          </button>
        </div>
      </section>

      {/* Cuadrícula visual tipo plano de salón */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {mesas.map((mesa) => {
          const st = estiloMesa(mesa.estado);
          return (
            <article
              key={mesa.id}
              className={`bg-white rounded-3xl border-2 p-5 shadow-sm transition-all flex flex-col justify-between gap-4 ${st.borde}`}
            >
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-serif text-xl font-bold ${st.fondoIcono}`}>
                  {mesa.numeroMesa}
                </div>
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${st.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${st.punto}`} />
                  {mesa.estado}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-stone-900 text-base">Mesa #{mesa.numeroMesa}</h3>
                <p className="text-xs text-stone-500 mt-1 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-stone-400" />
                  Capacidad para <strong>{mesa.capacidad} personas</strong>
                </p>
              </div>

              <Link
                to="/comandas"
                className="w-full py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-orange-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <ReceiptText className="w-3.5 h-3.5" /> Gestionar Comandas
              </Link>
            </article>
          );
        })}
      </section>
    </AppLayout>
  );
};