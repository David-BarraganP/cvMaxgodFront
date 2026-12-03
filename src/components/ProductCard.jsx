import { ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/formatPrice';

const PLACEHOLDER = 'https://placehold.co/600x600?text=Sin+imagen';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();
  const { isAuthenticated } = useAuth();

  const sold = product.isAvailable === false;
  const inCart = cartItems.some((item) => item.productId === product.id);

  // Fotos de la pieza: la segunda se muestra al pasar el cursor
  const images = product.productImgs?.length
    ? product.productImgs.map((img) => img.url)
    : [PLACEHOLDER];

  // "Oro · 18k · 3.5 g"
  const details = [
    product.material,
    product.karat ? `${product.karat}k` : null,
    product.weight ? `${parseFloat(product.weight)} g` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Inicia sesión para agregar piezas al carrito');
      navigate('/login');
      return;
    }
    addToCart(product.id);
  };

  return (
    <div onClick={() => navigate(`/products/${product.id}`)} className="group cursor-pointer">
      {/* Foto */}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-white border border-sand">
        <img
          src={images[0]}
          alt={product.title}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${
            images[1] ? 'group-hover:opacity-0' : 'group-hover:scale-105'
          } ${sold ? 'grayscale' : ''}`}
        />
        {images[1] && (
          <img
            src={images[1]}
            alt=""
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${
              sold ? 'grayscale' : ''
            }`}
          />
        )}

        {/* Etiquetas */}
        {sold ? (
          <span className="absolute top-3 left-3 bg-ink text-white text-[10px] font-semibold uppercase tracking-[0.18em] px-3 py-1 rounded-full">
            Vendido
          </span>
        ) : (
          product.condition === 'used' && (
            <span className="absolute top-3 left-3 bg-brand text-ink text-[10px] font-semibold uppercase tracking-[0.18em] px-3 py-1 rounded-full">
              Usado
            </span>
          )
        )}
      </div>

      {/* Información */}
      <div className="pt-4 space-y-1">
        {product.category && (
          <p className="text-[11px] uppercase tracking-[0.18em] text-primary-400">
            {product.category.name}
          </p>
        )}
        <h3 className="font-sans text-sm font-semibold uppercase tracking-wide text-ink line-clamp-2">
          {product.title}
        </h3>
        {details && <p className="text-xs text-gray-500">{details}</p>}
        <p className={`text-lg font-semibold ${sold ? 'text-gray-400 line-through' : 'text-ink'}`}>
          {formatPrice(product.price)}
        </p>

        <button
          onClick={handleAdd}
          disabled={sold || inCart}
          className="btn-primary w-full mt-2 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-ink disabled:hover:text-white"
        >
          <ShoppingBag className="h-4 w-4" />
          {sold ? 'Vendido' : inCart ? 'En el carrito' : 'Agregar'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
