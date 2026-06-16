import axios from 'axios';

// CAMBIA ESTO por tu URL de Ngrok actual
const BASE_URL = 'https://factor-stoning-curry.ngrok-free.dev/api'; 

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

export const userService = {
  // Añadimos el servicio de visita aquí
  registrarVisita: (userId) => api.post('/usuarios/registrar-visita', { userId }),
};

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export default api;