import api from './api';

export const productImgService = {
  // Sube varias fotos en una sola petición (el backend usa upload.array('images', 10)).
  // Devuelve un arreglo con las imágenes creadas.
  create: async (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    const response = await api.post('/product_images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Elimina una foto (también de Cloudinary)
  delete: async (id) => {
    const response = await api.delete(`/product_images/${id}`);
    return response.data;
  },
};
