import { api } from './api';

// Re-exportamos el authService bueno para eliminar el duplicado que no guardaba el token
export { authService } from './authService';

export const menuService = {
  // Tu back calcula el turno actual automáticamente (no recibe ?turno)
  obtenerMenu: () => api.get('/menu'),
  obtenerIngredientes: () => api.get('/menu/ingredientes'),
  crearIngrediente: (payload: Record<string, unknown>) => api.post('/menu/ingredientes', payload),
  enviarPropuestaMenu: (payload: Record<string, unknown>) => api.post('/menu/propuestas', payload),
  listarMisPropuestas: () => api.get('/menu/propuestas/mias'),
};

export const pedidosService = {
  crearPedido: (payload: Record<string, unknown>) => api.post('/pedidos', payload),
  modificarPedido: (pedidoId: string, payload: Record<string, unknown>) =>
    api.put(`/pedidos/${pedidoId}`, payload),
  cancelarPedido: (pedidoId: string) => api.patch(`/pedidos/${pedidoId}/cancelar`),
  // Tu back espera List<String> en el body (un arreglo de códigos)
  aplicarCupones: (pedidoId: string, codigos: string[]) =>
    api.post(`/pedidos/${pedidoId}/cupones`, codigos),
  // Tu back espera PagoRequestDto en el body
  procesarPago: (pedidoId: string, payload: Record<string, unknown>) =>
    api.post(`/pedidos/${pedidoId}/pagar`, payload),
};

export const reservacionesService = {
  listarMesas: () => api.get('/reservaciones/mesas'),
  listarMias: () => api.get('/reservaciones/mias'),
  crear: (payload: Record<string, unknown>) => api.post('/reservaciones', payload),
  reagendar: (id: string, payload: Record<string, unknown>) =>
    api.put(`/reservaciones/${id}/reagendar`, payload),
  cancelar: (id: string) => api.post(`/reservaciones/${id}/cancelar`),
  hacerCheckIn: (id: string) => api.patch(`/reservaciones/${id}/checkin`),
  expirar: (id: string) => api.patch(`/reservaciones/${id}/expirar`),
};

// Se conserva este objeto para no romper imports en MesasPage/ComandasPage,
// pero apuntando a los endpoints reales de tu backend
export const mesasService = {
  listarMesas: () => api.get('/reservaciones/mesas'),
  listarComandas: () => api.get('/pedidos/kds'),
  crearComanda: (payload: Record<string, unknown>) => api.post('/pedidos', payload),
  modificarComanda: (pedidoId: string, payload: Record<string, unknown>) =>
    api.put(`/pedidos/${pedidoId}`, payload),
  cerrarCuenta: (pedidoId: string, pagoPayload: Record<string, unknown>) =>
    api.post(`/pedidos/${pedidoId}/pagar`, pagoPayload),
};

export const kdsService = {
  obtenerCola: () => api.get('/pedidos/kds'),
  aceptarOrden: (pedidoId: string) => api.patch(`/pedidos/${pedidoId}/aceptar`),
  // En tu back no existe /rechazar; la acción equivalente es cancelar
  rechazarOrden: (pedidoId: string) => api.patch(`/pedidos/${pedidoId}/cancelar`),
  marcarLista: (pedidoId: string) => api.patch(`/pedidos/${pedidoId}/listo`),
  obtenerInventario: () => api.get('/menu/ingredientes'),
  enviarPropuestaMenu: (payload: Record<string, unknown>) => api.post('/menu/propuestas', payload),
  listarMisPropuestas: () => api.get('/menu/propuestas/mias'),
};

export const direccionesService = {
  listar: () => api.get('/direcciones'),
  agregar: (payload: Record<string, unknown>) => api.post('/direcciones', payload),
  eliminar: (direccionId: string) => api.delete(`/direcciones/${direccionId}`),
};

export const resenasService = {
  listarTodas: () => api.get('/resenas'),
  listarMias: () => api.get('/resenas/mias'),
  crear: (payload: Record<string, unknown>) => api.post('/resenas', payload),
};