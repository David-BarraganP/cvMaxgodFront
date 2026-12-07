import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

// Estilo de los enlaces del menú: el activo lleva una línea amarilla
const navLinkClass = ({ isActive }) =>
  `text-xs font-semibold uppercase tracking-[0.18em] transition-colors hover:text-gold-dark ${
    isActive ? 'text-ink border-b-2 border-brand pb-1' : 'text-gray-600'
  }`;

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  const cartCount = getCartCount();
  const isAdmin = isAuthenticated && user?.rol === 'admin';

  // Icono del carrito con el contador de piezas
  const CartLink = ({ onClick }) => (
    <Link
      to="/cart"
      onClick={onClick}
      aria-label="Carrito"
      className="relative text-ink hover:text-gold-dark transition-colors"
    >
      <ShoppingBag className="h-6 w-6" />
      {cartCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-brand text-ink text-[11px] font-bold rounded-full h-5 w-5 flex items-center justify-center">
          {cartCount}
        </span>
      )}
    </Link>
  );

  return (
    <>
      {/* Barra de aviso superior */}
      <div className="print:hidden bg-ink text-brand text-center text-[11px] font-medium uppercase tracking-[0.2em] py-2 px-4">
        Compra en línea · Recoge en el local
      </div>

      <nav className="print:hidden bg-white border-b border-sand sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" onClick={closeMenu} className="flex items-center">
              <img
                src="/logo-moneda.jpg"
                alt="Maxgold Compraventa"
                className="h-14 w-14 rounded-full object-cover"
              />
            </Link>

            {/* Escritorio */}
            <div className="hidden md:flex items-center gap-8">
              <NavLink to="/catalogo" className={navLinkClass}>
                Catálogo
              </NavLink>

              {isAuthenticated && (
                <NavLink to="/orders" className={navLinkClass}>
                  Mis pedidos
                </NavLink>
              )}

              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  Panel
                </NavLink>
              )}

              {isAuthenticated ? (
                <>
                  <CartLink />
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-2 text-sm text-gray-700">
                      <User className="h-5 w-5" />
                      {user?.userName}
                    </span>
                    <button
                      onClick={handleLogout}
                      aria-label="Cerrar sesión"
                      className="text-gray-600 hover:text-red-600 transition-colors"
                    >
                      <LogOut className="h-5 w-5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-5">
                  <Link
                    to="/login"
                    className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-600 hover:text-gold-dark transition-colors"
                  >
                    Ingresar
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Registrarse
                  </Link>
                </div>
              )}
            </div>

            {/* Móvil: carrito y botón del menú */}
            <div className="flex md:hidden items-center gap-4">
              {isAuthenticated && <CartLink onClick={closeMenu} />}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="text-ink"
              >
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Móvil: menú desplegable */}
        {menuOpen && (
          <div className="md:hidden border-t border-sand bg-white px-4 py-4 space-y-1">
            <Link
              to="/catalogo"
              onClick={closeMenu}
              className="block py-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-700"
            >
              Catálogo
            </Link>

            {isAuthenticated && (
              <Link
                to="/orders"
                onClick={closeMenu}
                className="block py-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-700"
              >
                Mis pedidos
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                onClick={closeMenu}
                className="block py-3 text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark"
              >
                Panel de administración
              </Link>
            )}

            {isAuthenticated ? (
              <div className="flex items-center justify-between pt-3 mt-2 border-t border-sand">
                <span className="flex items-center gap-2 text-sm text-gray-700">
                  <User className="h-5 w-5" />
                  {user?.userName}
                </span>
                <button
                  onClick={handleLogout}
                  aria-label="Cerrar sesión"
                  className="text-gray-600 hover:text-red-600"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="pt-3 mt-2 border-t border-sand space-y-3">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="block py-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-700"
                >
                  Ingresar
                </Link>
                <Link to="/register" onClick={closeMenu} className="btn-primary block text-center">
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
