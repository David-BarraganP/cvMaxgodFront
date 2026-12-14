import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ExternalLink, Plus, Pencil, Eye, EyeOff, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';
import { productImgService } from '../../services/productImgService';
import Loader from '../../components/Loader';
import { formatPrice } from '../../utils/formatPrice';

const PLACEHOLDER = 'https://placehold.co/160x160?text=Sin+foto';
//internalCode
const FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'available', label: 'Disponibles' },
  { value: 'unavailable', label: 'No disponibles' },
];

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setProducts(await productService.getAll());
      } catch (error) {
        console.error('Error fetching products:', error);
        toast.error('Error al cargar los productos');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleToggle = async (product) => {
    const makeAvailable = !product.isAvailable;
    if (
      makeAvailable &&
      !window.confirm('¿Volver a poner esta pieza como disponible? Asegúrate de que no esté reservada en un pedido pendiente.')
    ) {
      return;
    }
    try {
      const updated = await productService.update(product.id, { isAvailable: makeAvailable });
      // Se confirma con lo que devolvió el servidor, no con lo que se esperaba
      if (updated.isAvailable !== makeAvailable) {
        toast.error('El servidor no aplicó el cambio. Revisa que "isAvailable" esté en FIELDS del backend.');
        return;
      }
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, isAvailable: updated.isAvailable } : p)));
      toast.success(makeAvailable ? 'Pieza disponible' : 'Pieza marcada como no disponible');
    } catch (error) {
      toast.error(error.response?.data?.error || 'No se pudo actualizar la pieza');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`¿Eliminar "${product.title}"? Esta acción no se puede deshacer.`)) return;
    try {
      await productService.delete(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.success('Producto eliminado');
      // Limpia sus fotos de Cloudinary (si ya no existen, se ignora el error)
      await Promise.allSettled((product.productImgs || []).map((img) => productImgService.delete(img.id)));
    } catch (error) {
      toast.error(error.response?.data?.error || 'No se pudo eliminar. Si la pieza ya tiene pedidos, márcala como no disponible.');
    }
  };

  const matchesFilter = (p) =>
    filter === 'all' || (filter === 'available' ? p.isAvailable : !p.isAvailable);

  const text = query.trim().toLowerCase();
  const matchesQuery = (p) =>
    !text || p.title?.toLowerCase().includes(text) || p.internalCode?.toLowerCase().includes(text);

  const visible = products.filter((p) => matchesFilter(p) && matchesQuery(p));
  const countOf = (value) =>
    value === 'all'
      ? products.length
      : products.filter((p) => (value === 'available' ? p.isAvailable : !p.isAvailable)).length;

  return (
    <div>
      <h1 className="text-4xl font-semibold text-ink">Productos</h1>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">{products.length} piezas en total.</p>
        <Link to="/admin/products/new" className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> Nuevo producto
        </Link>
      </div>

      <div className="mt-6 relative max-w-lg">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre o código interno"
          aria-label="Buscar producto"
          className="input-field pl-10"
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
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
        <p className="mt-8 text-center text-gray-500">No hay productos que coincidan.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((product) => {
            const details = [
              product.material,
              product.karat ? `${product.karat}k` : null,
              product.weight ? `${parseFloat(product.weight)} g` : null,
            ]
              .filter(Boolean)
              .join(' · ');

            return (
              <li key={product.id} className="card !p-3 flex items-center gap-4">
                <img
                  src={product.productImgs?.[0]?.url || PLACEHOLDER}
                  alt=""
                  loading="lazy"
                  className="h-16 w-16 shrink-0 rounded-md object-cover border border-sand"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink truncate">{product.title}</p>
                  <p className="text-xs text-gray-500 truncate">
                    Id interno #.
                    {product.internalCode ? `${product.internalCode} · ` : ''}
                    {details || 'Sin detalles'}
                  </p>
                  {/* En celular el precio y el estado van debajo del nombre */}
                  <p className="sm:hidden mt-1 text-sm font-semibold">
                    {formatPrice(product.price)}{' '}
                    <span className={product.isAvailable ? 'text-green-700' : 'text-gray-500'}>
                      · {product.isAvailable ? 'Disponible' : 'No disponible'}
                    </span>
                  </p>
                </div>
                <div className="hidden sm:block text-right">
                  <p className="font-semibold">{formatPrice(product.price)}</p>
                  <span
                    className={`inline-block mt-1 text-xs font-semibold px-3 py-0.5 rounded-full ${
                      product.isAvailable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {product.isAvailable ? 'Disponible' : 'No disponible'}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    to={`/admin/products/${product.id}/edit`}
                    className="rounded-md p-2 text-gray-500 hover:bg-sand hover:text-ink"
                    aria-label={`Editar ${product.title}`}
                    title="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggle(product)}
                    className="rounded-md p-2 text-gray-500 hover:bg-sand hover:text-ink"
                    aria-label={product.isAvailable ? 'Marcar como no disponible' : 'Marcar como disponible'}
                    title={product.isAvailable ? 'Marcar como no disponible' : 'Marcar como disponible'}
                  >
                    {product.isAvailable ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <Link
                    to={`/products/${product.id}`}
                    className="hidden sm:block rounded-md p-2 text-gray-500 hover:bg-sand hover:text-ink"
                    aria-label={`Ver ${product.title} en la tienda`}
                    title="Ver en la tienda"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Eliminar ${product.title}`}
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AdminProducts;

