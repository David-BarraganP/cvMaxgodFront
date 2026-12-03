import api from './api';

export const cartService = {
  // Obtener todos los items del carrito del usuario
  getAll: async () => {
    const response = await api.get('/cart');
    return response.data;
  },


  // Agregar producto al carrito
  addToCart: async (productId) => {
    const response = await api.post('/cart', {productId});
    return response.data;
  },

  // Eliminar un producto del carrito
  remove: async (id) => {
    const response = await api.delete(`/cart/${id}`);
    return response.data;
  },
};
