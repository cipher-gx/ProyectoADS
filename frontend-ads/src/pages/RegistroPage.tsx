import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChefHat, User, Mail, Lock, Phone, Calendar, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../services/authService';

export default function RegistroPage() {
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    password: '',
    telefono: '',
    fechaNacimiento: '',
  });
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCargando(true);
    try {
      await authService.registro(formData);
      toast.success('Cuenta creada. Ahora inicia sesión.');
      navigate('/login');
    } catch (err: any) {
      const msg =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.mensaje || err.response?.data?.message;
      toast.error(msg || 'Error al registrar usuario. Verifica tus datos.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-stone-50">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-stone-950 text-white relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-amber-600/20 blur-3xl" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-700 flex items-center justify-center">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <span className="font-serif text-2xl font-bold">La Mesa</span>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <h2 className="font-serif text-4xl font-bold leading-tight">
            Únete y disfruta beneficios en tu cumpleaños.
          </h2>
          <p className="text-stone-400 leading-relaxed">
            Guarda tus direcciones de entrega, aplica cupones especiales y reserva mesas en segundos sin llamadas.
          </p>
        </div>

        <p className="relative z-10 text-xs text-stone-500">Registro de clientes · Acceso inmediato</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200/80 shadow-xl shadow-stone-900/5 p-8 sm:p-10">
          <div className="mb-7">
            <h1 className="font-serif text-3xl font-bold text-stone-900">Crear Cuenta</h1>
            <p className="text-sm text-stone-500 mt-1">Completa tus datos para comenzar a ordenar.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Nombre completo
              </label>
              <div className="relative">
                <User className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Juan Pérez"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  required
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  value={formData.correo}
                  onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                  required
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Contraseña (mín. 8 caracteres)
              </label>
              <div className="relative">
                <Lock className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="••••••••"
                  minLength={8}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Teléfono
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="5512345678"
                    minLength={10}
                    maxLength={15}
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    required
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Nacimiento
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={formData.fechaNacimiento}
                    onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                    required
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold text-sm shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {cargando ? 'Creando cuenta...' : 'Registrarme'}
              {!cargando && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-semibold text-orange-700 hover:text-orange-800">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}