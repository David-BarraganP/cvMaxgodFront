import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Gem, Tags, ClipboardList } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Pedidos', icon: ClipboardList },
  { to: '/admin/products', label: 'Productos', icon: Gem },
  { to: '/admin/categories', label: 'Categorías', icon: Tags },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
    isActive ? 'bg-ink text-brand' : 'text-gray-600 hover:bg-sand'
  }`;

const AdminLayout = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div className="flex flex-col md:flex-row gap-8">
      {/* Menú: lateral en escritorio, en fila con scroll en celular */}
      <aside className="md:w-56 shrink-0">
        <p className="hidden md:block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-3">
          Panel de administración
        </p>
        <nav className="flex md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  </div>
);

export default AdminLayout;
