import api from './api';

export const orderService = {
  // Pedidos del usuario autenticado
  getAll: async () => {
    const response = await api.get('/orders');
    return response.data;
  },

  // Admin: busca un pedido por su código de retiro
  getByCode: async (code) => {
    const response = await api.get(`/orders/code/${encodeURIComponent(code.trim())}`);
    return response.data;
  },

  // Admin: cambia el estado. data: { status, paymentMethod? }
  update: async (id, data) => {
    const response = await api.put(`/orders/${id}`, data);
    return response.data;
  },

  // Crea el pedido con las piezas del carrito.
  // data: { pickupName, pickupIdNumber, phone, notes, acceptedDataPolicy, paymentMode }
  create: async (data) => {
    const response = await api.post('/orders', data);
    return response.data;
  },
};
