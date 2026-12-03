import api from './api'

export const getOrders = () => {
  return api.get('/orders')
}

export const createOrder = (orderData) => {
  return api.post('/orders', orderData)
}

export const cancelOrder = (orderId) => {
  return api.patch(`/orders/${encodeURIComponent(orderId)}`, {
    status: 'Cancelled',
    cancelledAt: new Date().toISOString()
  })
}

export const updateOrderStatus = (orderId, status) =>
  api.patch(`/orders/${encodeURIComponent(orderId)}`, {
    status,
    ...(status === 'Cancelled' ? { cancelledAt: new Date().toISOString() } : {})
  })