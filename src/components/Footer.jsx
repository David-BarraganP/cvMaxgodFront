import { Link } from 'react-router-dom';
import { MapPin, Clock, MessageCircle } from 'lucide-react';
import { STORE, whatsappLink } from '../config/store';

const Footer = () => {
  const wa = whatsappLink();
  const hasContact = Boolean(STORE.address || STORE.hours || wa || STORE.instagram || STORE.facebook);

  return (
    <footer className="print:hidden bg-ink text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <img src="/logo-moneda.jpg" alt={STORE.name} className="h-16 w-16 rounded-full object-cover" />
          <p className="mt-4 font-display text-2xl text-white">{STORE.name}</p>
          <p className="mt-2 text-sm text-gray-400 max-w-xs">
            Joyería y compraventa. Piezas únicas que compras en línea y recoges en nuestro local.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand">Tienda</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link to="/catalogo" className="hover:text-white">Catálogo</Link></li>
            <li><Link to="/orders" className="hover:text-white">Mis pedidos</Link></li>
            <li><Link to="/cart" className="hover:text-white">Carrito</Link></li>
            <li><Link to="/privacidad" className="hover:text-white">Política de datos personales</Link></li>
          </ul>
        </div>

        {hasContact && (
        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand">Visítanos</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {STORE.address && (
              <li className="flex gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-brand" />
                {STORE.mapsUrl ? (
                  <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="hover:text-white">{STORE.address}</a>
                ) : (
                  <span>{STORE.address}</span>
                )}
              </li>
            )}
            {STORE.hours && (
              <li className="flex gap-2">
                <Clock className="h-4 w-4 mt-0.5 shrink-0 text-brand" />
                <span>{STORE.hours}</span>
              </li>
            )}
            {wa && (
              <li className="flex gap-2">
                <MessageCircle className="h-4 w-4 mt-0.5 shrink-0 text-brand" />
                <a href={wa} target="_blank" rel="noreferrer" className="hover:text-white">Escríbenos por WhatsApp</a>
              </li>
            )}
            {STORE.instagram && (
              <li><a href={STORE.instagram} target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a></li>
            )}
            {STORE.facebook && (
              <li><a href={STORE.facebook} target="_blank" rel="noreferrer" className="hover:text-white">Facebook</a></li>
            )}
          </ul>
        </div>
        )}
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} {STORE.name}. Todos los derechos reservados.
      </div>
    </footer>
  );
};

export default Footer;
