import { useState } from 'react';
import toast from 'react-hot-toast';
import { orderService } from '../../services/orderService';
import { formatPrice } from '../../utils/formatPrice';
import {
  NEXT_STATUS,
  ACTION_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_MODE_LABEL,
} from '../../utils/orderStatus';

const Field = ({ label, value }) => (
  <div>
    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">{label}</p>
    <p className="mt-0.5 text-sm font-semibold text-ink break-words">{value || '—'}</p>
  </div>
);

// Detalle de un pedido con las acciones de estado
const OrderDetail = ({ order, onChanged }) => {
  const [paymentMethod, setPaymentMethod] = useState('');
  const [busy, setBusy] = useState(false);

  const items = order.orderItems || [];
  const actions = NEXT_STATUS[order.status] || [];
  const needsPayment = order.paymentMode === 'in_store';

  const changeStatus = async (status) => {
    if (status === 'cancelled' && !window.confirm('¿Cancelar este pedido? Las piezas volverán al catálogo.')) return;
    if (status === 'delivered' && needsPayment && !paymentMethod) {
      toast.error('Indica cómo pagó el cliente');
      return;
    }

    try {
      setBusy(true);
      await orderService.update(order.id, {
        status,
        ...(status === 'delivered' && needsPayment && { paymentMethod }),
      });
      toast.success('Pedido actualizado');
      await onChanged();
    } catch (error) {
      const data = error.response?.data;
      toast.error(data?.error || data?.paymentMethod || 'No se pudo actualizar el pedido');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Datos para verificar contra la cédula al entregar */}
      <div className="bg-cream border border-sand rounded-lg p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark mb-3">
          Verificar al entregar
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Field label="Nombre" value={order.pickupName} />
          <Field label="Cédula" value={order.pickupIdNumber} />
          <Field label="Teléfono" value={order.phone} />
          <Field label="Cuenta" value={order.user ? `${order.user.userName} · ${order.user.email}` : ''} />
          <Field label="Pago" value={PAYMENT_MODE_LABEL[order.paymentMode] || order.paymentMode} />
          {order.paymentMethod && (
            <Field label="Pagó con" value={PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod} />
          )}
        </div>
        {order.notes && <p className="mt-4 text-sm text-gray-700">Notas: {order.notes}</p>}
      </div>

      <ul className="divide-y divide-sand border-y border-sand">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
            <div className="flex min-w-0 items-center gap-3">
              {/* El código interno es lo que sirve para ubicar la pieza en la vitrina */}
               <p className="mt-1 text-xs font-semibold text-gold-dark">
                      Id interno #. 
                </p>
              <span
                className={`shrink-0 rounded px-2.5 py-1 text-sm font-semibold tracking-wide ${
                  item.internalCode ? 'bg-ink text-brand' : 'bg-red-100 text-red-700'
                }`}
              >
                {item.internalCode || 'Sin código'}
              </span>
              <span className="text-gray-700">{item.title}</span>
            </div>
            <span className="font-semibold whitespace-nowrap">{formatPrice(item.price)}</span>
          </li>
        ))}
        <li className="flex justify-between py-3 font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </li>
      </ul>

      {actions.length > 0 && (
        <div className="space-y-3">
          {actions.includes('delivered') && needsPayment && (
            <div>
              <label htmlFor={`pm-${order.id}`} className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                ¿Cómo pagó el cliente?
              </label>
              <select
                id={`pm-${order.id}`}
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="input-field sm:max-w-xs"
              >
                <option value="">Selecciona…</option>
                {Object.entries(PAYMENT_METHOD_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {actions.map((status) => (
              <button
                key={status}
                type="button"
                disabled={busy}
                onClick={() => changeStatus(status)}
                className={
                  status === 'cancelled'
                    ? 'px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-red-300 text-red-700 hover:bg-red-50 disabled:opacity-50'
                    : 'btn-primary disabled:opacity-50'
                }
              >
                {ACTION_LABEL[status]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
