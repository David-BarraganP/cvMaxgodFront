import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Store } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { formatPrice } from '../utils/formatPrice';

const PLACEHOLDER = 'https://placehold.co/800x800?text=Sin+imagen';
const CONDITION_LABELS = { new: 'Nueva', used: 'Usada' };

const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setSelectedImage(0);
        const data = await productService.getOne(id);
        setProduct(data);
      } catch (error) {
        console.error('Error fetching product:', error);
        toast.error('No encontramos esta pieza');
        navigate('/catalogo');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) return <Loader />;
  if (!product) return null;

  const sold = product.isAvailable === false;
  const inCart = cartItems.some((item) => item.productId === product.id);

  const images = product.productImgs?.length
    ? product.productImgs.map((img) => img.url)
    : [PLACEHOLDER];

  // Datos de la joya: solo se muestran los que tienen valor
  const specs = [
    ['Material', capitalize(product.material)],
    ['Quilataje', product.karat ? `${product.karat}k` : null],
    ['Peso', product.weight ? `${parseFloat(product.weight)} g` : null],
    ['Talla', product.size],
    ['Condición', CONDITION_LABELS[product.condition]],
  ].filter(([, value]) => value);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Inicia sesión para agregar piezas al carrito');
      navigate('/login');
      return;
    }
    addToCart(product.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/catalogo"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-600 hover:text-ink mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14">
        {/* Galería */}
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-white border border-sand">
            <img
              src={images[selectedImage]}
              alt={product.title}
              className={`h-full w-full object-cover ${sold ? 'grayscale' : ''}`}
            />
            {sold && (
              <span className="absolute top-4 left-4 bg-ink text-white text-[11px] font-semibold uppercase tracking-[0.18em] px-4 py-1.5 rounded-full">
                Vendido
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`Ver foto ${index + 1}`}
                  className={`aspect-square overflow-hidden rounded-md bg-white border-2 transition-colors ${
                    selectedImage === index ? 'border-ink' : 'border-sand hover:border-gold'
                  }`}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Información */}
        <div className="space-y-6">
          {product.category && (
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary-400">
              {product.category.name}
            </p>
          )}

          <h1 className="text-4xl lg:text-5xl font-semibold text-ink leading-tight">
            {product.title}
          </h1>

          <p className={`text-3xl font-semibold ${sold ? 'text-gray-400 line-through' : 'text-ink'}`}>
            {formatPrice(product.price)}
          </p>

          <p className="text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>

          {specs.length > 0 && (
            <dl className="border-t border-sand">
              {specs.map(([label, value]) => (
                <div key={label} className="flex justify-between py-3 border-b border-sand text-sm">
                  <dt className="uppercase tracking-[0.15em] text-gray-500 text-xs">{label}</dt>
                  <dd className="font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* Acción */}
          <div className="space-y-3 pt-2">
            {sold ? (
              <>
                <button disabled className="btn-primary w-full opacity-40 cursor-not-allowed hover:bg-ink hover:text-white">
                  Vendido
                </button>
                <p className="text-sm text-gray-500 text-center">Esta pieza ya fue vendida.</p>
              </>
            ) : inCart ? (
              <button onClick={() => navigate('/cart')} className="btn-secondary w-full">
                Ya está en tu carrito · Ver carrito
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3.5"
              >
                <ShoppingBag className="h-5 w-5" />
                Agregar al carrito
              </button>
            )}
          </div>

          <div className="flex items-start gap-3 bg-sand/50 rounded-lg p-4 text-sm text-gray-700">
            <Store className="h-5 w-5 mt-0.5 shrink-0 text-ink" />
            <p>
              Retiro en nuestro local. Aparta tu pieza en línea y recógela con tu documento y tu
              código de retiro.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;