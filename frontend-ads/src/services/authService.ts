import api from './api';
import type { AuthResponse, LoginRequest, RegistroRequest } from '../types/auth.types';

export const authService = {
  // Tu back devuelve ResponseEntity<String>, no un objeto con token
  registro: async (data: RegistroRequest): Promise<string> => {
    const response = await api.post<string>('/auth/registro', data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
    }
  },

  // En AuthRestController usaste @RequestParam String correo,
  // por eso el body va en null y el correo se manda en params (?correo=...)
  solicitarRecuperacion: async (correo: string): Promise<string> => {
    const response = await api.post<string>('/auth/recuperar', null, {
      params: { correo },
    });
    return response.data;
  },

  validarCodigo: async (correo: string, codigo: string): Promise<{ resetToken: string }> => {
    const response = await api.post<{ resetToken: string }>('/auth/validar-codigo', {
      correo,
      codigo,
    });
    return response.data;
  },

  restablecerPassword: async (resetToken: string, nuevaPassword: string): Promise<string> => {
    const response = await api.post<string>('/auth/restablecer-password', {
      resetToken,
      nuevaPassword,
    });
    return response.data;
  },

  // Solo permitido para rol ADMIN en SecurityConfig
  registrarEmpleado: async (payload: Record<string, unknown>): Promise<string> => {
    const response = await api.post<string>('/auth/registro-empleado', payload);
    return response.data;
  },
};