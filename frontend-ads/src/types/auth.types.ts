export type RolUsuario = 'CLIENTE' | 'MESERO' | 'CHEF' | 'ADMIN';

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  nombre: string;
  id: string;
  rol: RolUsuario;
}

export interface RegistroRequest {
  correo: string;
  password: string;
  nombre: string;
  telefono: string;
  fechaNacimiento: string; // YYYY-MM-DD
}

export interface RegistroEmpleadoRequest {
  correo: string;
  password: string;
  nombre: string;
  telefono: string;
  fechaNacimiento?: string;
  rol: 'MESERO' | 'CHEF';
  direccionEmpleado: string;
  curp: string;
  rfc: string;
  horarioLaboral: '08:00-15:00' | '15:00-22:00';
  urlIdentification?: string;
}