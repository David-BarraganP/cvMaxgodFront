// export const whatsappLink = (text = 'Hola, quiero información sobre una pieza') =>
//   STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}` : '';
// Datos del local. Llena solo lo que tengas: lo que quede vacío no se muestra.
export const STORE = {
  name: 'Compraventa Maxgold',
  legalName: 'Compraventa Maxgold', // razón social o nombre del titular del negocio, tal como está en el RUT
  nit: '123456789', // NIT o cédula del responsable
  contactEmail: 'copraventamaxgoldyopal@hotmail.com', // correo para consultas y reclamos sobre datos personales
  whatsapp: 'https://wa.me/573115768343?s=t', // solo números con indicativo, ej: 573001234567
  address: 'calle 10 #19 - 34 centro', // ej: Calle 00 # 00-00, Ciudad
  mapsUrl: 'mapUrl', // enlace de Google Maps (opcional)
  hours: 'Lunes a sábado, 8:00 a. m. a 6:00 p. m.', // ej: Lunes a sábado, 9:00 a. m. a 6:00 p. m.
  instagram: 'https://www.instagram.com/compraventamaxgold', // enlace completo (opcional)
  facebook: 'https://www.facebook.com/compraventa.maxgold', // enlace completo (opcional)
};

export const whatsappLink = (text = 'Hola, quiero información sobre una pieza') =>
  STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}` : '';
