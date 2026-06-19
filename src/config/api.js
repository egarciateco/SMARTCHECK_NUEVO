import axios from 'axios';

// La URL base es la raíz del servidor
const api = axios.create({
  baseURL: 'https://smartcheck-proyecto-final.onrender.com',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/biometria', credentials),
};

export default api;