import api from './api';

export const orderService = {
  // Pedidos del usuario autenticado
  getAll: async () => {
    const response = await api.get('/orders');
    return response.data;
  },

  // Crea el pedido con las piezas del carrito.
  // data: { pickupName, pickupIdNumber, phone, notes, acceptedDataPolicy, paymentMode }
  create: async (data) => {
    const response = await api.post('/orders', data);
    return response.data;
  },
};
