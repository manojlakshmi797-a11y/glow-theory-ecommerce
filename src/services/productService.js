import api from './api'

export const getProducts = async () => api.get('/products')

export const getProductById = (id) => api.get(`/products/${id}`)

export const createProduct = product => api.post('/products', product)

export const updateProduct = (id, product) =>
  api.put(`/products/${encodeURIComponent(id)}`, product)

export const deleteProduct = id =>
  api.delete(`/products/${encodeURIComponent(id)}`)