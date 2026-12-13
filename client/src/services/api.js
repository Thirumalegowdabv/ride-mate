import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerUser = (userData) => api.post('/auth/register', userData);
export const loginUser = (credentials) => api.post('/auth/login', credentials);
export const getMe = () => api.get('/auth/me');

export const getRides = (params) => api.get('/rides', { params });
export const createRide = (rideData) => api.post('/rides', rideData);
export const deleteRide = (id) => api.delete(`/rides/${id}`);
export const joinRide = (id, payload) => api.post(`/rides/${id}/join`, payload);
export const leaveRide = (id) => api.post(`/rides/${id}/leave`);
export const approveJoinRequest = (rideId, requestId) =>
  api.post(`/rides/${rideId}/requests/${requestId}/approve`);
export const declineJoinRequest = (rideId, requestId) =>
  api.post(`/rides/${rideId}/requests/${requestId}/decline`);
export const completeRide = (rideId) => api.post(`/rides/${rideId}/complete`);

export default api;
