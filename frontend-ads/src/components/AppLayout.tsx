import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  CalendarDays,
  MapPin,
  Star,
  Grid2x2,
  ReceiptText,
  Flame,
  Package,
  UserPlus,
  LogOut,
  Menu,
  X,
  ChefHat,
} from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../services/authService';
import type { RolUsuario } from '../types/auth.types';

interface AppLayoutProps {
  children: ReactNode;
  titulo: string;
  subtitulo?: string;
  dark?: boolean;
  acciones?: ReactNode;
}

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: RolUsuario[];
}

const NAV_ITEMS: NavItem[] = [
  { to: '/inicio', label: 'Inicio', icon: LayoutDashboard, roles: ['CLIENTE', 'MESERO', 'CHEF', 'ADMIN'] },
  { to: '/menu', label: 'Menú', icon: UtensilsCrossed, roles: ['CLIENTE', 'MESERO', 'CHEF', 'ADMIN'] },
  { to: '/pedidos', label: 'Mis Pedidos', icon: ShoppingBag, roles: ['CLIENTE', 'ADMIN'] },
  { to: '/reservaciones', label: 'Reservaciones', icon: CalendarDays, roles: ['CLIENTE', 'MESERO', 'ADMIN'] },
  { to: '/direcciones', label: 'Direcciones', icon: MapPin, roles: ['CLIENTE', 'ADMIN'] },
  { to: '/mesas', label: 'Mapa de Mesas', icon: Grid2x2, roles: ['MESERO', 'ADMIN'] },
  { to: '/comandas', label: 'Comandas', icon: ReceiptText, roles: ['MESERO', 'ADMIN'] },
  { to: '/kds', label: 'Monitor KDS', icon: Flame, roles: ['CHEF', 'MESERO', 'ADMIN'] },
  { to: '/inventario', label: 'Inventario y Menú', icon: Package, roles: ['CHEF', 'ADMIN'] },
  { to: '/resenas', label: 'Reseñas', icon: Star, roles: ['CLIENTE', 'MESERO', 'CHEF', 'ADMIN'] },
  { to: '/admin/empleados', label: 'Empleados', icon: UserPlus, roles: ['ADMIN'] },
];

export const AppLayout = ({ children, titulo, subtitulo, dark = false, acciones }: AppLayoutProps) => {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const rol = (localStorage.getItem('rol') as RolUsuario) || 'CLIENTE';
  const nombre = localStorage.getItem('nombre') || 'Usuario';
  const iniciales = nombre
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const enlacesVisibles = NAV_ITEMS.filter((item) => item.roles.includes(rol));

  const handleLogout = async () => {
    await authService.logout();
    localStorage.removeItem('rol');
    localStorage.removeItem('nombre');
    localStorage.removeItem('usuarioId');
    toast.success('Sesión cerrada correctamente');
    navigate('/login');
  };

  return (
    <div className={`min-h-screen flex ${dark ? 'bg-zinc-950 text-zinc-100' : 'bg-stone-50 text-stone-900'}`}>
      {/* Overlay móvil */}
      {sidebarAbierto && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarAbierto(false)}
        />
      )}

      {/* Sidebar oscuro fijo */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 bg-stone-950 text-stone-200 border-r border-stone-800/80 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarAbierto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-18 px-6 flex items-center justify-between border-b border-stone-800/80">
          <Link to="/inicio" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-700 flex items-center justify-center shadow-lg shadow-orange-950/50">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-serif text-lg font-bold tracking-tight text-white block leading-none">
                La Mesa
              </span>
              <span className="text-[11px] uppercase tracking-widest text-amber-400/90 font-semibold">
                Bistró & POS
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarAbierto(false)}
            className="lg:hidden p-1.5 rounded-lg text-stone-400 hover:bg-stone-800 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {enlacesVisibles.map((item) => {
            const Icon = item.icon;
            const activo = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarAbierto(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activo
                    ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md shadow-orange-950/40'
                    : 'text-stone-400 hover:text-white hover:bg-stone-900'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${activo ? 'text-white' : 'text-stone-500'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-stone-800/80 bg-stone-900/40">
          <div className="flex items-center gap-3 mb-3 px-1">
            <div className="w-9 h-9 rounded-full bg-amber-600/20 border border-amber-500/30 text-amber-300 flex items-center justify-center text-xs font-bold">
              {iniciales}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{nombre}</p>
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-800 text-amber-400">
                {rol}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/20 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`sticky top-0 z-30 border-b backdrop-blur-md px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 ${
            dark
              ? 'bg-zinc-950/85 border-zinc-800/80'
              : 'bg-white/85 border-stone-200/80'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarAbierto(true)}
              className={`lg:hidden p-2 rounded-xl border ${
                dark
                  ? 'border-zinc-800 text-zinc-300 hover:bg-zinc-900'
                  : 'border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">
                {titulo}
              </h1>
              {subtitulo && (
                <p className={`text-xs sm:text-sm mt-0.5 ${dark ? 'text-zinc-400' : 'text-stone-500'}`}>
                  {subtitulo}
                </p>
              )}
            </div>
          </div>
          {acciones && <div className="flex items-center gap-2.5 flex-wrap">{acciones}</div>}
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};