import { useState, useEffect, useMemo } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

// Círculo de categoría: foto de una pieza de esa categoría, o texto si no hay foto
const CategoryCircle = ({ label, image, text, active, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-2 shrink-0 w-20 sm:w-24">
    <span
      className={`h-16 w-16 sm:h-20 sm:w-20 rounded-full overflow-hidden flex items-center justify-center border-2 transition-colors ${
        active ? 'border-ink' : 'border-sand hover:border-gold'
      } ${image ? 'bg-white' : 'bg-ink text-white'}`}
    >
      {image ? (
        <img src={image} alt={label} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="text-[11px] font-semibold tracking-[0.15em]">{text}</span>
      )}
    </span>
    <span
      className={`text-[10px] sm:text-[11px] uppercase tracking-[0.15em] text-center leading-tight ${
        active ? 'text-ink font-semibold' : 'text-gray-500'
      }`}
    >
      {label}
    </span>
  </button>
);

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [hideSold, setHideSold] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prods, cats] = await Promise.all([
          productService.getAll(),
          categoryService.getAll(),
        ]);
        setProducts(prods);
        setCategories(cats);
      } catch (error) {
        console.error('Error fetching catalog:', error);
        toast.error('Error al cargar el catálogo');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Foto representativa de cada categoría: la primera pieza que tenga foto
  const categoryImages = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      if (p.categoryId && !map[p.categoryId] && p.productImgs?.length) {
        map[p.categoryId] = p.productImgs[0].url;
      }
    });
    return map;
  }, [products]);

  const visibleProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    let list = products.filter((p) => {
      if (selectedCategory && p.categoryId !== selectedCategory) return false;
      if (hideSold && p.isAvailable === false) return false;
      if (!term) return true;
      return (
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.material.toLowerCase().includes(term)
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
    }
    return list;
  }, [products, selectedCategory, searchTerm, sortBy, hideSold]);

  return (
    <div>
      {/* Título y categorías */}
      <section className="bg-white border-b border-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
          <h1 className="text-4xl sm:text-5xl font-semibold text-ink">Catálogo</h1>
          <p className="mt-2 text-gray-600 text-sm">
            Piezas únicas en oro y joyería. Aparta la tuya y recógela en nuestro local.
          </p>

          <div className="mt-8 flex gap-4 sm:gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <CategoryCircle
              label="Ver todo"
              text="TODO"
              active={selectedCategory === ''}
              onClick={() => setSelectedCategory('')}
            />
            {categories.map((category) => (
              <CategoryCircle
                key={category.id}
                label={category.name}
                text={category.name.charAt(0).toUpperCase()}
                image={categoryImages[category.id]}
                active={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Filtros y piezas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div className="relative md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar por nombre o material"
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={hideSold}
                onChange={(e) => setHideSold(e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Ocultar vendidas
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Ordenar"
              className="input-field w-auto text-sm"
            >
              <option value="recent">Más recientes</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
            </select>

            <span className="text-sm text-gray-500">
              {visibleProducts.length} {visibleProducts.length === 1 ? 'pieza' : 'piezas'}
            </span>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : visibleProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No encontramos piezas con esos filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Products;
