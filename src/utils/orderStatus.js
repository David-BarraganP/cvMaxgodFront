// Estados del pedido (los mismos de TRANSITIONS en tu orderController)
export const ORDER_STATUS = {
  pending: { label: 'Pendiente de retiro', className: 'bg-brand/30 text-ink' },
  paid: { label: 'Pagado', className: 'bg-green-100 text-green-800' },
  ready_pickup: { label: 'Listo para retiro', className: 'bg-green-100 text-green-800' },
  delivered: { label: 'Entregado', className: 'bg-gray-100 text-gray-700' },
  cancelled: { label: 'Cancelado', className: 'bg-red-100 text-red-700' },
};

export const getStatus = (status) =>
  ORDER_STATUS[status] || { label: status || '—', className: 'bg-gray-100 text-gray-700' };

// Cambios de estado que puede hacer el admin (igual que TRANSITIONS del backend)
export const NEXT_STATUS = {
  pending: ['ready_pickup', 'cancelled'],
  paid: ['ready_pickup', 'cancelled'],
  ready_pickup: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export const ACTION_LABEL = {
  ready_pickup: 'Marcar listo para retiro',
  delivered: 'Entregar pedido',
  cancelled: 'Cancelar pedido',
};

export const PAYMENT_METHOD_LABEL = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  card: 'Tarjeta',
};

export const PAYMENT_MODE_LABEL = {
  in_store: 'Pago en el local',
  online: 'Pago en línea',
};
