import { Link } from 'react-router-dom';
import {
  UtensilsCrossed,
  ShoppingBag,
  CalendarDays,
  MapPin,
  Grid2x2,
  ReceiptText,
  Flame,
  Package,
  Star,
  UserPlus,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import type { RolUsuario } from '../types/auth.types';

interface TarjetaAcceso {
  to: string;
  titulo: string;
  descripcion: string;
  icono: typeof UtensilsCrossed;
  colorIcono: string;
  roles: RolUsuario[];
}

const ACCESOS: TarjetaAcceso[] = [
  {
    to: '/menu',
    titulo: 'Menú del Turno',
    descripcion: 'Explora platillos activos, promociones 2x1 y arma tu pedido a domicilio.',
    icono: UtensilsCrossed,
    colorIcono: 'bg-orange-100 text-orange-700',
    roles: ['CLIENTE', 'ADMIN'],
  },
  {
    to: '/pedidos',
    titulo: 'Mis Pedidos',
    descripcion: 'Rastrea tu orden en vivo por WebSocket, modifica, paga o cancela.',
    icono: ShoppingBag,
    colorIcono: 'bg-amber-100 text-amber-700',
    roles: ['CLIENTE', 'ADMIN'],
  },
  {
    to: '/reservaciones',
    titulo: 'Reservaciones',
    descripcion: 'Aparta tu mesa, consulta tu anticipo o reagenda tu cita en salón.',
    icono: CalendarDays,
    colorIcono: 'bg-emerald-100 text-emerald-700',
    roles: ['CLIENTE', 'ADMIN'],
  },
  {
    to: '/direcciones',
    titulo: 'Mis Direcciones',
    descripcion: 'Administra tus ubicaciones de entrega con validación de distancia.',
    icono: MapPin,
    colorIcono: 'bg-sky-100 text-sky-700',
    roles: ['CLIENTE', 'ADMIN'],
  },
  {
    to: '/mesas',
    titulo: 'Mapa de Mesas',
    descripcion: 'Disponibilidad del salón en tiempo real, check-in y control de retardos.',
    icono: Grid2x2,
    colorIcono: 'bg-teal-100 text-teal-700',
    roles: ['MESERO', 'ADMIN'],
  },
  {
    to: '/comandas',
    titulo: 'Comandas y Cobro',
    descripcion: 'Levanta pedidos en mesa, edita platillos y divide cuentas al cerrar.',
    icono: ReceiptText,
    colorIcono: 'bg-indigo-100 text-indigo-700',
    roles: ['MESERO', 'ADMIN'],
  },
  {
    to: '/kds',
    titulo: 'Monitor KDS',
    descripcion: 'Acepta órdenes entrantes en 5 min, controla cocina activa y cola STANDBY.',
    icono: Flame,
    colorIcono: 'bg-red-100 text-red-700',
    roles: ['CHEF', 'ADMIN'],
  },
  {
    to: '/inventario',
    titulo: 'Inventario y Propuestas',
    descripcion: 'Revisa stock de ingredientes y envía propuestas de ajuste al menú.',
    icono: Package,
    colorIcono: 'bg-violet-100 text-violet-700',
    roles: ['CHEF', 'ADMIN'],
  },
  {
    to: '/resenas',
    titulo: 'Reseñas',
    descripcion: 'Consulta las opiniones de clientes y califica el servicio y platillos.',
    icono: Star,
    colorIcono: 'bg-yellow-100 text-yellow-700',
    roles: ['CLIENTE', 'MESERO', 'CHEF', 'ADMIN'],
  },
  {
    to: '/admin/empleados',
    titulo: 'Alta de Empleados',
    descripcion: 'Registra nuevos meseros y chefs con horario, RFC y CURP.',
    icono: UserPlus,
    colorIcono: 'bg-stone-200 text-stone-800',
    roles: ['ADMIN'],
  },
];

export const InicioPage = () => {
  const rol = (localStorage.getItem('rol') as RolUsuario) || 'CLIENTE';
  const nombre = localStorage.getItem('nombre') || 'Usuario';
  const visibles = ACCESOS.filter((a) => a.roles.includes(rol));

  return (
    <AppLayout titulo="Panel Principal" subtitulo="Accesos rápidos según tu perfil operativo">
      {/* Banner de bienvenida */}
      <section className="relative overflow-hidden rounded-3xl bg-stone-950 text-white p-8 sm:p-10 mb-8 shadow-xl shadow-stone-900/10">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-orange-600/20 blur-3xl pointer-events-none" />
        <div className="absolute right-20 -bottom-20 w-56 h-56 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Sesión activa · {rol}
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight">
            Hola, {nombre}
          </h2>
          <p className="text-stone-300 mt-2.5 text-sm sm:text-base leading-relaxed">
            Todo el restaurante está sincronizado con tu servidor en tiempo real. Elige un módulo para comenzar.
          </p>
        </div>
      </section>

      {/* Grid de módulos */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibles.map((item) => {
          const Icon = item.icono;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group bg-white rounded-2xl p-6 border border-stone-200/80 shadow-sm hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.colorIcono}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="w-8 h-8 rounded-full bg-stone-100 text-stone-500 group-hover:bg-orange-600 group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
                <h3 className="text-base font-bold text-stone-900 group-hover:text-orange-700 transition-colors">
                  {item.titulo}
                </h3>
                <p className="text-sm text-stone-500 mt-1.5 leading-relaxed">
                  {item.descripcion}
                </p>
              </div>
            </Link>
          );
        })}
      </section>
    </AppLayout>
  );
};