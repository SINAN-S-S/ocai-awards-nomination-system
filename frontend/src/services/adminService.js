import api from './api';

export async function fetchAdminDashboard() {
  const response = await api.get('/admin/dashboard');
  return response.data;
}

export async function fetchAdminNominations(params = {}) {
  const response = await api.get('/admin/nominations', { params });
  return response.data;
}

export async function fetchAdminNominationById(id) {
  const response = await api.get(`/admin/nominations/${id}`);
  return response.data;
}

export async function updateNominationStatus(id, payload) {
  const response = await api.patch(`/admin/nominations/${id}/status`, payload);
  return response.data;
}

export async function fetchAdminAwards(params = {}) {
  const response = await api.get('/admin/awards', { params });
  return response.data;
}

export async function createAdminAward(payload) {
  const response = await api.post('/admin/awards', payload);
  return response.data;
}

export async function updateAdminAward(id, payload) {
  const response = await api.patch(`/admin/awards/${id}`, payload);
  return response.data;
}

export async function fetchAdminUsers(params = {}) {
  const response = await api.get('/admin/users', { params });
  return response.data;
}

export async function fetchAdminUserById(id) {
  const response = await api.get(`/admin/users/${id}`);
  return response.data;
}

export async function fetchAdminUserNominations(id, params = {}) {
  const response = await api.get(`/admin/users/${id}/nominations`, { params });
  return response.data;
}

