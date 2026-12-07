import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import Loader from '../components/Loader';
import { formatPrice } from '../utils/formatPrice';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, loading, fetchCart, getCartTotal } = useCart();

  const [form, setForm] = useState({
    pickupName: user?.userName || '',
    pickupIdNumber: '',
    phone: '',
    notes: '',
  });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  // Validación básica antes de enviar (el servidor valida de nuevo)
  const validate = () => {
    const newErrors = {};
    if (form.pickupName.trim().length < 3) newErrors.pickupName = 'Escribe el nombre completo';
    if (!/^[0-9A-Za-z]{5,15}$/.test(form.pickupIdNumber.replace(/[.\s-]/g, ''))) newErrors.pickupIdNumber = 'Documento no válido (5 a 15 caracteres)';
    if (!/^\+?\d{7,15}$/.test(form.phone.replace(/[\s-]/g, ''))) newErrors.phone = 'Teléfono no válido';
    if (!consent) newErrors.acceptedDataPolicy = 'Debes autorizar el tratamiento de tus datos';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      const order = await orderService.create({
        pickupName: form.pickupName.trim(),
        pickupIdNumber: form.pickupIdNumber.trim(),
        phone: form.phone.trim(),
        notes: form.notes.trim(),
        acceptedDataPolicy: true,
        paymentMode: 'in_store',
      });
      await fetchCart(); // el carrito queda vacío
      toast.success('¡Pedido creado!');
      navigate('/orders', { state: { newOrderId: order?.id } });
    } catch (error) {
      const data = error.response?.data;
      // 400: el backend devuelve la lista de errores por campo
      if (error.response?.status === 400 && data && typeof data === 'object' && !data.error) {
        // 400: el backend devuelve { campo: 'mensaje' }
        setErrors(data);
        toast.error('Revisa los datos del formulario');
      } else {
        // 409: alguna pieza ya no está disponible
        const unavailable = data?.unavailable?.length ? `: ${data.unavailable.join(', ')}` : '';
        toast.error(`${data?.error || 'No se pudo crear el pedido'}${unavailable}`);
        if (error.response?.status === 409) {
          await fetchCart();
          navigate('/cart');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (cartItems.length === 0) return <Navigate to="/cart" replace />;

  const inputClass = (name) =>
    `w-full border bg-white px-3 py-3 text-sm focus:outline-none focus:border-ink ${
      errors[name] ? 'border-red-500' : 'border-sand'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-4xl font-semibold text-ink mb-8">Finalizar pedido</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-2 card space-y-5">
          <div>
            <h2 className="text-2xl font-semibold text-ink">Quién recoge el pedido</h2>
            <p className="text-sm text-gray-600 mt-1">
              Estos datos se verifican en el local al entregar tu pieza. Debe coincidir con el documento de quien recoge.
            </p>
          </div>

          <div>
            <label htmlFor="pickupName" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Nombre completo
            </label>
            <input id="pickupName" name="pickupName" value={form.pickupName} onChange={handleChange} className={inputClass('pickupName')} autoComplete="name" />
            {errors.pickupName && <p className="text-xs text-red-600 mt-1">{errors.pickupName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="pickupIdNumber" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                Cédula
              </label>
              <input id="pickupIdNumber" name="pickupIdNumber" inputMode="numeric" value={form.pickupIdNumber} onChange={handleChange} className={inputClass('pickupIdNumber')} />
              {errors.pickupIdNumber && <p className="text-xs text-red-600 mt-1">{errors.pickupIdNumber}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                Teléfono
              </label>
              <input id="phone" name="phone" inputMode="tel" value={form.phone} onChange={handleChange} className={inputClass('phone')} autoComplete="tel" />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Notas (opcional)
            </label>
            <textarea id="notes" name="notes" rows={2} value={form.notes} onChange={handleChange} className={inputClass('notes')} />
          </div>

          <div>
            <label className="flex items-start gap-3 text-sm text-gray-700">
              <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors({ ...errors, acceptedDataPolicy: undefined }); }} className="mt-1" />
              <span>
                Autorizo a Compraventa Maxgold a tratar mis datos personales para verificar mi identidad en la entrega,
                de acuerdo con la{' '}
                <Link to="/privacidad" className="underline text-gold-dark">política de tratamiento de datos</Link>.
              </span>
            </label>
            {errors.acceptedDataPolicy && <p className="text-xs text-red-600 mt-1">{errors.acceptedDataPolicy}</p>}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-50">
            {submitting ? 'Creando pedido…' : 'Confirmar pedido'}
          </button>
        </form>

        <aside className="lg:col-span-1">
          <div className="card sticky top-28">
            <h2 className="text-2xl font-semibold text-ink mb-4">Tu pedido</h2>
            <ul className="space-y-3 mb-4">
              {cartItems.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-700 truncate">{item.product?.title}</span>
                  <span className="font-semibold whitespace-nowrap">{formatPrice(item.product?.price)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-sand pt-3 flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>{formatPrice(getCartTotal())}</span>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              Retiro y pago en el local. Recibirás un código para entregar al recoger tu pieza.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
