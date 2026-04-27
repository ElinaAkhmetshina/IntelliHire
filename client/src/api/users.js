import api from './axiosInstance';

export const getUser        = (id)          => api.get(`/users/${id}`);
export const updateUser     = (id, data)    => api.patch(`/users/${id}`, data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const changePassword = (id, data)    => api.patch(`/users/${id}/password`, data);
