import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChefHat, Mail, Lock, ArrowRight, Flame, CalendarCheck, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../services/authService';

export default function LoginPage() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCargando(true);
    try {
      const data = await authService.login({ correo, password });
      localStorage.setItem('rol', data.rol || 'CLIENTE');
      localStorage.setItem('nombre', data.nombre || correo);
      localStorage.setItem('usuarioId', data.id || '');
      toast.success(`Bienvenido de vuelta, ${data.nombre || correo}`);
      navigate('/inicio');
    } catch (err: any) {
      const msg =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.mensaje || err.response?.data?.message;
      toast.error(msg || 'Correo o contraseña incorrectos');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-stone-50">
      {/* Panel izquierdo gastronómico */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-stone-950 text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-orange-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-600/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-700 flex items-center justify-center shadow-lg">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-serif text-2xl font-bold block leading-none">La Mesa</span>
            <span className="text-xs uppercase tracking-widest text-amber-400">Bistró & Gestión Integral</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h2 className="font-serif text-4xl font-bold leading-tight">
            Del salón a la cocina, sincronizado al segundo.
          </h2>
          <p className="text-stone-400 text-base leading-relaxed">
            Ordena platillos por turno, reserva tu mesa favorita y coordina comandas con monitoreo KDS en tiempo real.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-4">
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <Utensils className="w-5 h-5 text-amber-400 shrink-0" />
              <span className="text-sm text-stone-200">Menú dinámico por turno con cálculo de envío y cupones</span>
            </div>
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <CalendarCheck className="w-5 h-5 text-amber-400 shrink-0" />
              <span className="text-sm text-stone-200">Reservaciones con control de tolerancia y check-in en salón</span>
            </div>
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <Flame className="w-5 h-5 text-amber-400 shrink-0" />
              <span className="text-sm text-stone-200">Tablero KDS conectado por WebSockets en vivo</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-stone-500">
          © {new Date().getFullYear()} La Mesa · Plataforma de Restaurante
        </p>
      </div>

      {/* Panel derecho: formulario */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200/80 shadow-xl shadow-stone-900/5 p-8 sm:p-10">
          <div className="mb-8">
            <div className="lg:hidden inline-flex items-center gap-2 mb-4 text-orange-700 font-serif font-bold text-xl">
              <ChefHat className="w-6 h-6" /> La Mesa
            </div>
            <h1 className="font-serif text-3xl font-bold text-stone-900">Iniciar Sesión</h1>
            <p className="text-sm text-stone-500 mt-1.5">
              Ingresa tus credenciales para acceder a tu panel.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="correo" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="correo"
                  type="email"
                  placeholder="ejemplo@correo.com"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Contraseña
                </label>
                <Link to="/recuperar" className="text-xs font-semibold text-orange-700 hover:text-orange-800">
                  ¿La olvidaste?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold text-sm shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {cargando ? 'Ingresando...' : 'Entrar al sistema'}
              {!cargando && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-stone-500">
            ¿Nuevo aquí?{' '}
            <Link to="/registro" className="font-semibold text-orange-700 hover:text-orange-800">
              Crea tu cuenta de cliente
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}