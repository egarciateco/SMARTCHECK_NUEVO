import axios from 'axios';

// Esta es la única URL que usará toda tu aplicación
const BASE_URL = 'https://factor-stoning-curry.ngrok-free.dev/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const userService = {
  registrarVisita: (userId) => api.post('/usuarios/registrar-visita', { userId }),
};

export const facialAuthService = {
  loginWithFace: (formData) => 
    api.post('/auth/facial/login', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export default api;