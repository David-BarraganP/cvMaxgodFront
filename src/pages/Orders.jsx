import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Printer, PackageCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../services/orderService';
import Loader from '../components/Loader';
import { formatPrice } from '../utils/formatPrice';
import { getStatus } from '../utils/orderStatus';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

const Orders = () => {
  const { state } = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await orderService.getAll();
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
        toast.error('Error al cargar tus pedidos');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <Loader />;

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <PackageCheck className="mx-auto h-12 w-12 text-gray-400" />
        <h2 className="mt-4 text-3xl font-semibold text-ink">Aún no tienes pedidos</h2>
        <Link to="/catalogo" className="btn-primary inline-block mt-6">Ver catálogo</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-4xl font-semibold text-ink mb-8">Mis pedidos</h1>

      <div className="space-y-6">
        {orders.map((order) => {
          const status = getStatus(order.status);
          const isNew = state?.newOrderId === order.id;
          const items = order.OrderItem || order.orderItems || [];
          return (
            <article key={order.id} className={`card ${isNew ? 'ring-2 ring-brand' : ''}`}>
              <header className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500">
                    Pedido #{order.id} · {formatDate(order.createdAt)}
                  </p>
                  <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${status.className}`}>
                    {status.label}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-gray-500">Código de retiro</p>
                  <p className="text-2xl font-semibold tracking-widest text-ink">{order.pickupCode}</p>
                </div>
              </header>

              <ul className="divide-y divide-sand border-y border-sand">
                {items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 py-3 text-sm">
                    <span className="text-gray-700">{item.title}</span>
                    <span className="font-semibold whitespace-nowrap">{formatPrice(item.price)}</span>
                  </li>
                ))}
              </ul>

              <footer className="flex flex-wrap items-center justify-between gap-3 mt-4">
                <p className="text-xs text-gray-600">
                  Recoge: {order.pickupName}. Presenta tu cédula y este código en el local.
                </p>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-lg">{formatPrice(order.total)}</span>
                  <button onClick={() => window.print()} className="btn-secondary print:hidden flex items-center gap-2">
                    <Printer className="h-4 w-4" /> Imprimir
                  </button>
                </div>
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default Orders;

