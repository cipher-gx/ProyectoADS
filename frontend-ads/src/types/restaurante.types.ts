export type TurnoMenu = 'DESAYUNO' | 'COMIDA' | 'CENA' | 'GENERAL';
export type CategoriaEspecial = 'ESTANDAR' | 'INFANTIL' | 'VEGETARIANO';
export type TipoAccionPropuesta = 'ANADIR_PLATILLO' | 'QUITAR_PLATILLO';
export type EstadoPropuesta = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
export type EstadoMesa = 'DISPONIBLE' | 'OCUPADA' | 'RESERVADA';
export type EstadoReservacion = 'CONFIRMADA' | 'EN_CURSO' | 'CANCELADA' | 'EXPIRADA_TOLERANCIA';
export type TipoPedido = 'DOMICILIO' | 'MESA';
export type EstadoPedido =
  | 'PENDIENTE_ACEPTACION'
  | 'ACEPTADO'
  | 'STANDBY'
  | 'EN_PREPARACION'
  | 'LISTO'
  | 'EN_CAMINO'
  | 'ENTREGADO'
  | 'CANCELADO';
export type MetodoPago = 'TARJETA' | 'EFECTIVO';

export interface Platillo {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  costoExtra: number;
  turno: TurnoMenu;
  categoria: CategoriaEspecial;
  enPromocion2x1: boolean;
  porcentajePromoGlobal: number;
  disponible: boolean;
}

export interface Ingrediente {
  id: string;
  nombre: string;
  existenciaActual: number;
  stockMinimo: number;
}

export interface Mesa {
  id: string;
  numeroMesa: number;
  capacidad: number;
  estado: EstadoMesa;
}

export interface DetallePedidoResponse {
  id: string;
  platilloId: string;
  nombrePlatillo: string;
  cantidad: number;
  precioUnitario: number;
  costoExtraUnitario: number;
}

export interface PedidoResponse {
  id: string;
  clienteId: string;
  clienteNombre: string;
  chefNombre: string | null;
  numeroMesa: number | null;
  direccionTexto: string | null;
  tipoPedido: TipoPedido;
  estado: EstadoPedido;
  creadoEn: string;
  limiteAceptacion: string | null;
  aceptadoEn: string | null;
  limiteModificacion: string | null;
  subtotal: number;
  impuestos: number;
  costoEnvio: number;
  descuentoTotal: number;
  propinaRepartidor: number;
  total: number;
  metodoPago: MetodoPago | null;
  solicitaFactura: boolean;
  rfcFacturacion: string | null;
  pagado: boolean;
  detalles: DetallePedidoResponse[];
}

export interface DireccionResponse {
  id: string;
  clienteId: string;
  direccionTexto: string;
  latitud: number;
  longitud: number;
  distanciaKm: number;
  esPrincipal: boolean;
}

export interface ResenaResponse {
  id: string;
  clienteId: string;
  clienteNombre: string;
  estrellasServicio: number;
  estrellasProducto: number;
  comentario: string;
  origenPlataforma: string;
  creadoEn: string;
}

export interface ReservacionResponse {
  id: string;
  clienteId: string;
  clienteNombre: string;
  mesaId: string;
  numeroMesa: number;
  fechaHoraCita: string;
  fechaHoraTolerancia: string;
  numPersonas: number;
  anticipoPagado: number;
  reagendada: boolean;
  estado: EstadoReservacion;
  folioCancelacion: string | null;
  montoReembolso: number | null;
}

export interface PropuestaMenuResponse {
  id: string;
  chefId: string;
  chefNombre: string;
  platilloObjetivoId: string | null;
  tipoAccion: TipoAccionPropuesta;
  nombrePlatillo: string;
  descripcion: string;
  precioSugerido: number;
  turno: TurnoMenu;
  categoria: CategoriaEspecial;
  estado: EstadoPropuesta;
  creadoEn: string;
}