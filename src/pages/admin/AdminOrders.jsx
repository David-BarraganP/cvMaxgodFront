import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../../services/orderService';
import OrderDetail from '../../components/admin/OrderDetail';
import Loader from '../../components/Loader';
import { formatPrice } from '../../utils/formatPrice';
import { getStatus } from '../../utils/orderStatus';

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'ready_pickup', label: 'Listos' },
  { value: 'delivered', label: 'Entregados' },
  { value: 'cancelled', label: 'Cancelados' },
];


const formatDate = (value) =>
  value ? new Date(value).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '';

const StatusBadge = ({ status }) => {
  const s = getStatus(status);
  return <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${s.className}`}>{s.label}</span>;
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  const [code, setCode] = useState('');
  const [found, setFound] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [searching, setSearching] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setOrders(await orderService.getAll());
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Error al cargar los pedidos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setNotFound(false);
    setFound(null);
    try {
      setSearching(true);
      setFound(await orderService.getByCode(code));
    } catch (error) {
      if (error.response?.status === 404) setNotFound(true);
      else toast.error('Error al buscar el pedido');
    } finally {
      setSearching(false);
    }
  };

  // Después de cambiar un estado: refresca la lista y el resultado de la búsqueda
  const handleChanged = async () => {
    await fetchOrders();
    if (found) {
      try {
        setFound(await orderService.getByCode(found.pickupCode));
      } catch (error) {
        console.error(error);
      }
    }
  };

  const visible = filter === 'all' ? orders : orders.filter((o) => o.status === filter);
  const countOf = (value) => (value === 'all' ? orders.length : orders.filter((o) => o.status === value).length);

  return (
    <div>
      <h1 className="text-4xl font-semibold text-ink">Pedidos</h1>

      {/* Búsqueda por código de retiro */}
      <form onSubmit={handleSearch} className="mt-6 flex gap-3 max-w-lg">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="MG-XXXXXX"
          className="input-field uppercase"
          aria-label="Código de retiro"
        />
        <button type="submit" disabled={searching} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          <Search className="h-4 w-4" /> Buscar
        </button>
      </form>

      {notFound && <p className="mt-4 text-sm text-red-600">No existe ningún pedido con ese código.</p>}

      {found && (
        <div className="card mt-6 ring-2 ring-brand">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">Pedido #{found.id} · {formatDate(found.createdAt)}</p>
              <p className="text-2xl font-semibold tracking-widest text-ink">{found.pickupCode}</p>
            </div>
            <StatusBadge status={found.status} />
          </div>
          <OrderDetail key={found.id + found.status} order={found} onChanged={handleChanged} />
        </div>
      )}

      {/* Lista con filtros */}
      <div className="mt-10 flex flex-wrap gap-2">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border transition-colors ${
              filter === value ? 'bg-ink text-brand border-ink' : 'bg-white text-gray-600 border-sand hover:border-ink'
            }`}
          >
            {label} ({countOf(value)})
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : visible.length === 0 ? (
        <p className="mt-8 text-center text-gray-500">No hay pedidos en esta categoría.</p>
      ) : (
        <div className="mt-6 space-y-3">
          {visible.map((order) => {
            const open = expandedId === order.id;
            return (
              <article key={order.id} className="card !p-0 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : order.id)}
                  className="w-full flex flex-wrap items-center justify-between gap-3 p-4 text-left hover:bg-cream"
                  aria-expanded={open}
                >
                  <div>
                    <p className="font-semibold tracking-widest text-ink">{order.pickupCode}</p>
                    <p className="text-xs text-gray-500">{order.pickupName} · {formatDate(order.createdAt)}</p>
                    {/* Códigos internos de las piezas, para verlos sin abrir el pedido */}
                    <p className="mt-1 text-xs font-semibold text-gold-dark">
                      Id interno #. 
                      {(order.orderItems || []).map((item) => item.internalCode).filter(Boolean).join(' · ') || 'Sin códigos'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold">{formatPrice(order.total)}</span>
                    <StatusBadge status={order.status} />
                  </div>
                </button>
                {open && (
                  <div className="border-t border-sand p-4">
                    <OrderDetail key={order.id + order.status} order={order} onChanged={handleChanged} />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;