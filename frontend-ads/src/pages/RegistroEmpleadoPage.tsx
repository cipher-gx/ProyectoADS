import { useState, type FormEvent } from 'react';
import { UserPlus, Shield, Clock, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { authService } from '../services/authService';

export default function RegistroEmpleadoPage() {
  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    password: '',
    telefono: '',
    fechaNacimiento: '',
    rol: 'MESERO' as 'MESERO' | 'CHEF',
    direccionEmpleado: '',
    curp: '',
    rfc: '',
    horarioLaboral: '08:00-15:00' as '08:00-15:00' | '15:00-22:00',
    urlIdentification: '',
  });
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const payload = {
        ...form,
        fechaNacimiento: form.fechaNacimiento || undefined,
        urlIdentification: form.urlIdentification || undefined,
      };
      const resp = await authService.registrarEmpleado(payload);
      toast.success(resp || 'Empleado registrado correctamente.');
      setForm({
        nombre: '',
        correo: '',
        password: '',
        telefono: '',
        fechaNacimiento: '',
        rol: 'MESERO',
        direccionEmpleado: '',
        curp: '',
        rfc: '',
        horarioLaboral: '08:00-15:00',
        urlIdentification: '',
      });
    } catch (err: any) {
      const msg =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.mensaje || err.response?.data?.message;
      toast.error(msg || 'Error al registrar empleado.');
    } finally {
      setGuardando(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-4 focus:ring-orange-600/10';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5';

  return (
    <AppLayout
      titulo="Alta de Empleados"
      subtitulo="Registro de personal operativo (Meseros y Chefs) exclusivo para administradores"
    >
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-stone-200/80 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Bloque 1: Credenciales y perfil */}
          <div>
            <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2 pb-2 mb-4 border-b border-stone-100">
              <Shield className="w-4 h-4 text-orange-600" /> Datos de acceso y contacto
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Nombre completo</label>
                <input
                  className={inputClass}
                  placeholder="Carlos Méndez"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Correo institucional</label>
                <input
                  type="email"
                  className={inputClass}
                  placeholder="empleado@lamesa.com"
                  value={form.correo}
                  onChange={(e) => setForm({ ...form, correo: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Contraseña temporal</label>
                <input
                  type="password"
                  className={inputClass}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Teléfono</label>
                <input
                  className={inputClass}
                  placeholder="5512345678"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          {/* Bloque 2: Puesto y turno */}
          <div>
            <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2 pb-2 mb-4 border-b border-stone-100">
              <Clock className="w-4 h-4 text-orange-600" /> Rol y turno laboral
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Rol</label>
                <select
                  className={inputClass}
                  value={form.rol}
                  onChange={(e) => setForm({ ...form, rol: e.target.value as 'MESERO' | 'CHEF' })}
                >
                  <option value="MESERO">MESERO</option>
                  <option value="CHEF">CHEF</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Horario laboral</label>
                <select
                  className={inputClass}
                  value={form.horarioLaboral}
                  onChange={(e) =>
                    setForm({ ...form, horarioLaboral: e.target.value as '08:00-15:00' | '15:00-22:00' })
                  }
                >
                  <option value="08:00-15:00">Matutino (08:00-15:00)</option>
                  <option value="15:00-22:00">Vespertino (15:00-22:00)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Nacimiento (opcional)</label>
                <input
                  type="date"
                  className={inputClass}
                  value={form.fechaNacimiento}
                  onChange={(e) => setForm({ ...form, fechaNacimiento: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Bloque 3: Documentación */}
          <div>
            <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2 pb-2 mb-4 border-b border-stone-100">
              <FileText className="w-4 h-4 text-orange-600" /> Documentación y domicilio
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>CURP</label>
                <input
                  className={`${inputClass} uppercase font-mono`}
                  placeholder="CURP a 18 caracteres"
                  value={form.curp}
                  onChange={(e) => setForm({ ...form, curp: e.target.value.toUpperCase() })}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>RFC</label>
                <input
                  className={`${inputClass} uppercase font-mono`}
                  placeholder="RFC con homoclave"
                  value={form.rfc}
                  onChange={(e) => setForm({ ...form, rfc: e.target.value.toUpperCase() })}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Dirección del empleado</label>
                <input
                  className={inputClass}
                  placeholder="Calle, número, colonia, alcaldía"
                  value={form.direccionEmpleado}
                  onChange={(e) => setForm({ ...form, direccionEmpleado: e.target.value })}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>URL de identificación (opcional)</label>
                <input
                  type="url"
                  className={inputClass}
                  placeholder="https://..."
                  value={form.urlIdentification}
                  onChange={(e) => setForm({ ...form, urlIdentification: e.target.value })}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={guardando}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold text-sm shadow-lg shadow-orange-600/20 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <UserPlus className="w-4 h-4" />
            {guardando ? 'Registrando empleado...' : 'Registrar Empleado'}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}