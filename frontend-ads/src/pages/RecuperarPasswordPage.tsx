import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, ShieldCheck, Lock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../services/authService';

export default function RecuperarPasswordPage() {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [correo, setCorreo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSolicitar = async (e: FormEvent) => {
    e.preventDefault();
    setCargando(true);
    try {
      const resp = await authService.solicitarRecuperacion(correo);
      toast.success(resp || 'Código enviado a tu correo.');
      setPaso(2);
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo enviar el código.');
    } finally {
      setCargando(false);
    }
  };

  const handleValidarCodigo = async (e: FormEvent) => {
    e.preventDefault();
    setCargando(true);
    try {
      const resp = await authService.validarCodigo(correo, codigo);
      setResetToken(resp.resetToken);
      toast.success('Código verificado. Define tu nueva contraseña.');
      setPaso(3);
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'Código inválido o expirado.');
    } finally {
      setCargando(false);
    }
  };

  const handleRestablecer = async (e: FormEvent) => {
    e.preventDefault();
    setCargando(true);
    try {
      await authService.restablecerPassword(resetToken, nuevaPassword);
      toast.success('Contraseña actualizada correctamente.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo actualizar la contraseña.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-stone-100 via-stone-50 to-orange-50/40">
      <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200/80 shadow-xl shadow-stone-900/5 p-8 sm:p-10">
        <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center mb-5">
          <KeyRound className="w-6 h-6" />
        </div>

        <h1 className="font-serif text-2xl font-bold text-stone-900">Recuperar Contraseña</h1>
        <p className="text-sm text-stone-500 mt-1 mb-6">
          Paso {paso} de 3 · {paso === 1 ? 'Solicitar código' : paso === 2 ? 'Verificar código' : 'Nueva contraseña'}
        </p>

        {/* Barra de progreso */}
        <div className="grid grid-cols-3 gap-2 mb-7">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded-full transition-colors ${
                paso >= n ? 'bg-orange-600' : 'bg-stone-200'
              }`}
            />
          ))}
        </div>

        {paso === 1 && (
          <form onSubmit={handleSolicitar} className="space-y-4">
            <div className="relative">
              <Mail className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="Tu correo registrado"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
              />
            </div>
            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
            >
              {cargando ? 'Enviando...' : 'Enviar código de recuperación'}
            </button>
          </form>
        )}

        {paso === 2 && (
          <form onSubmit={handleValidarCodigo} className="space-y-4">
            <div className="relative">
              <ShieldCheck className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Código recibido en tu correo"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-300 text-sm tracking-widest focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
              />
            </div>
            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
            >
              {cargando ? 'Validando...' : 'Validar código'}
            </button>
          </form>
        )}

        {paso === 3 && (
          <form onSubmit={handleRestablecer} className="space-y-4">
            <div className="relative">
              <Lock className="w-4.5 h-4.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                minLength={8}
                placeholder="Nueva contraseña (mín. 8 caracteres)"
                value={nuevaPassword}
                onChange={(e) => setNuevaPassword(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10"
              />
            </div>
            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
            >
              {cargando ? 'Guardando...' : 'Actualizar contraseña'}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-orange-700"
        >
          <ArrowLeft className="w-4 h-4" /> Volver al inicio de sesión
        </Link>
      </div>
    </div>
  );
}