import api from './api';

export async function submitNomination(payload) {
  const response = await api.post('/nominations', payload);
  return response.data;
}

export async function fetchMyNominations(params = {}) {
  const response = await api.get('/nominations/me', { params });
  return response.data;
}

export async function fetchCustomerDashboard() {
  const response = await api.get('/nominations/dashboard');
  return response.data;
}

export async function fetchMyNominationById(id) {
  const response = await api.get(`/nominations/${id}`);
  return response.data;
}

