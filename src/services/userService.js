import api from './api'

export const registerUser = (userData) => api.post('/users', userData)

export const getUsers = () => api.get('/users')

export const updateUserPassword = (userId, password) =>
  api.patch(`/users/${userId}`, { password })

export const updateUser = (userId, userData) =>
  api.patch(`/users/${encodeURIComponent(userId)}`, userData)