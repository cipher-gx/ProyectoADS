import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import './style/global.css';
import LoginPage from './pages/LoginPage';
import RegistroPage from './pages/RegistroPage';
import RecuperarPasswordPage from './pages/RecuperarPasswordPage';
import RegistroEmpleadoPage from './pages/RegistroEmpleadoPage';
import DireccionesPage from './pages/DireccionesPage';
import ResenasPage from './pages/ResenasPage';
import { InicioPage } from './pages/InicioPage';
import { MenuPage } from './pages/MenuPage';
import { PedidosPage } from './pages/PedidosPage';
import { ReservacionesPage } from './pages/ReservacionesPage';
import { MesasPage } from './pages/MesasPage';
import { ComandasPage } from './pages/ComandasPage';
import { KdsPage } from './pages/KdsPage';
import { InventarioPage } from './pages/InventarioPage';
import { ProtectedRoute } from './components/ProtectedRoute';

export function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegistroPage />} />
        <Route path="/recuperar" element={<RecuperarPasswordPage />} />

        <Route path="/inicio" element={<ProtectedRoute><InicioPage /></ProtectedRoute>} />
        <Route path="/menu" element={<ProtectedRoute rolesPermitidos={['CLIENTE', 'MESERO', 'CHEF', 'ADMIN']}><MenuPage /></ProtectedRoute>} />
        <Route path="/pedidos" element={<ProtectedRoute rolesPermitidos={['CLIENTE', 'ADMIN']}><PedidosPage /></ProtectedRoute>} />
        <Route path="/reservaciones" element={<ProtectedRoute rolesPermitidos={['CLIENTE', 'MESERO', 'ADMIN']}><ReservacionesPage /></ProtectedRoute>} />
        <Route path="/direcciones" element={<ProtectedRoute rolesPermitidos={['CLIENTE', 'ADMIN']}><DireccionesPage /></ProtectedRoute>} />
        <Route path="/resenas" element={<ProtectedRoute rolesPermitidos={['CLIENTE', 'MESERO', 'CHEF', 'ADMIN']}><ResenasPage /></ProtectedRoute>} />
        <Route path="/mesas" element={<ProtectedRoute rolesPermitidos={['MESERO', 'ADMIN']}><MesasPage /></ProtectedRoute>} />
        <Route path="/comandas" element={<ProtectedRoute rolesPermitidos={['MESERO', 'ADMIN']}><ComandasPage /></ProtectedRoute>} />
        <Route path="/kds" element={<ProtectedRoute rolesPermitidos={['CHEF', 'MESERO', 'ADMIN']}><KdsPage /></ProtectedRoute>} />
        <Route path="/inventario" element={<ProtectedRoute rolesPermitidos={['CHEF', 'ADMIN']}><InventarioPage /></ProtectedRoute>} />
        <Route path="/admin/empleados" element={<ProtectedRoute rolesPermitidos={['ADMIN']}><RegistroEmpleadoPage /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;