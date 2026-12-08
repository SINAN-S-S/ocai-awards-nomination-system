import api from './api';

export async function fetchAwards(params = {}) {
  const response = await api.get('/awards', { params });
  return response.data;
}

export async function fetchAwardById(id) {
  const response = await api.get(`/awards/${id}`);
  return response.data;
}

