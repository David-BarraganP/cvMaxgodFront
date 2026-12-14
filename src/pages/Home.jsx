import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBag, Store } from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { STORE, whatsappLink } from '../config/store';


const STEPS = [
  { icon: Search, title: 'Elige tu pieza', text: 'Cada joya es única: si está disponible, es tuya.' },
  { icon: ShoppingBag, title: 'Haz tu pedido', text: 'Reservamos la pieza y te damos un código de retiro.' },
  { icon: Store, title: 'Recógela en el local', text: 'Presenta tu cédula y tu código, paga y llévatela.' },
];

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const wa = whatsappLink();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await productService.getAll();
        setFeatured(data.filter((p) => p.isAvailable !== false).slice(0, 8));
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="text-white">
        <img src="/opi.jpg" className='absolute inset-0 w-full h-full' />
        {/* <!-- Capa oscura para mejorar contraste --> */}
    <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center relative">
        {/* <div className="relative z-10 flex flex-col items-center justify-center h-full text-white px-4"> */}
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-brand">Joyería y compraventa</p>
          <h1 className="mt-5 text-5xl sm:text-7xl font-semibold leading-[1.05]">
            Piezas únicas en oro,<br className="hidden sm:block" /> para toda la vida
          </h1>
          <p className="mt-6 text-gray-300 max-w-xl mx-auto text-sm sm:text-base">
            Compra en línea y recoge en nuestro local. Cada pieza es irrepetible y se verifica en la entrega.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/catalogo" className="bg-brand text-ink px-7 py-3 rounded-full text-sm font-semibold uppercase tracking-wider hover:bg-white transition-colors">
              Ver catálogo
            </Link>
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className="border border-white/40 text-white px-7 py-3 rounded-full text-sm font-semibold uppercase tracking-wider hover:bg-white hover:text-ink transition-colors">
                Escríbenos
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Piezas recientes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="text-4xl font-semibold text-ink">Piezas disponibles</h2>
          <Link to="/catalogo" className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark hover:text-ink">
            Ver todo →
          </Link>
        </div>

        {loading ? (
          <Loader />
        ) : featured.length === 0 ? (
          <p className="text-gray-500 py-10 text-center">Pronto tendremos nuevas piezas.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Cómo funciona */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <h2 className="text-4xl font-semibold text-ink text-center">¿Cómo comprar?</h2>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <div key={title} className="card text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ink text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-gray-500">Paso {index + 1}</p>
              <h3 className="mt-1 text-2xl font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Local */}
      {(STORE.address || STORE.hours) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="bg-white border border-sand rounded-lg p-8 text-center">
            <h2 className="text-3xl font-semibold text-ink">Visita nuestro local</h2>
            {STORE.address && <p className="mt-3 text-gray-700">{STORE.address}</p>}
            {STORE.hours && <p className="mt-1 text-sm text-gray-500">{STORE.hours}</p>}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
