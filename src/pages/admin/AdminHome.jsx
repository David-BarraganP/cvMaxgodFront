import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';
import { orderService } from '../../services/orderService';
import Loader from '../../components/Loader';

const Stat = ({ label, value, to, highlight }) => (
  <Link to={to} className={`card block ${highlight ? 'ring-2 ring-brand' : ''}`}>
    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">{label}</p>
    <p className="mt-2 text-4xl font-semibold text-ink font-display">{value}</p>
  </Link>
);

const AdminHome = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Para un admin, GET /orders devuelve los pedidos de todos los clientes
        const [products, orders] = await Promise.all([productService.getAll(), orderService.getAll()]);
        setStats({
          available: products.filter((p) => p.isAvailable).length,
          sold: products.filter((p) => !p.isAvailable).length,
          pending: orders.filter((o) => o.status === 'pending').length,
          ready: orders.filter((o) => o.status === 'ready_pickup').length,
        });
      } catch (error) {
        console.error('Error fetching admin stats:', error);
        toast.error('Error al cargar el resumen');
      }
    };
    fetchStats();
  }, []);

  if (!stats) return <Loader />;

  return (
    <div>
      <h1 className="text-4xl font-semibold text-ink">Resumen</h1>
      <p className="mt-1 text-sm text-gray-600">Lo que necesita tu atención hoy.</p>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Pedidos pendientes" value={stats.pending} to="/admin/orders" highlight={stats.pending > 0} />
        <Stat label="Listos para retiro" value={stats.ready} to="/admin/orders" />
        <Stat label="Piezas disponibles" value={stats.available} to="/admin/products" />
        <Stat label="Piezas no disponibles" value={stats.sold} to="/admin/products" />
      </div>
    </div>
  );
};

export default AdminHome;
