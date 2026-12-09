import api from '../api/client'

export const orderService = {
  place: (paymentMethod = 'COD', addressId = null) =>
    api.post('/api/orders/place', null, { params: { paymentMethod, addressId } }),

  checkout: (addressId) =>
    api.post('/api/orders/checkout', { addressId }),

  verify: (payload) =>
    api.post('/api/orders/verify', payload),

  myOrders: () =>
    api.get('/api/orders/my'),

  get: (id) =>
    api.get(`/api/orders/${id}`),
}
