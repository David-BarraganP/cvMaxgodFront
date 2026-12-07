import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';
import { formatPrice } from '../utils/formatPrice';

const PLACEHOLDER = 'https://placehold.co/200x200?text=Sin+imagen';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, loading, removeFromCart, getCartTotal, getCartCount } = useCart();

  const getProductImage = (product) => {
    if (product?.productImgs && product.productImgs.length > 0) {
      return product.productImgs[0].url;
    }
    return PLACEHOLDER;
  };

  // Datos de la joya en una línea: "Oro · 18k · 3.5 g · Talla 7"
  const getDetails = (product) => {
    const parts = [product?.material];
    if (product?.karat) parts.push(`${product.karat}k`);
    if (product?.weight) parts.push(`${parseFloat(product.weight)} g`);
    if (product?.size) parts.push(`Talla ${product.size}`);
    return parts.filter(Boolean).join(' · ');
  };

  if (loading) {
    return <Loader />;
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
          <h2 className="mt-4 text-3xl font-semibold text-ink">Tu carrito está vacío</h2>
          <p className="mt-2 text-gray-600">Explora el catálogo y aparta tus piezas favoritas.</p>
          <button onClick={() => navigate('/catalogo')} className="mt-6 btn-primary">
            Ver catálogo
          </button>
        </div>
      </div>
    );
  }

  // Piezas que ya se vendieron o reservaron mientras estaban en el carrito
  const hasUnavailable = cartItems.some((item) => item.product && !item.product.isAvailable);
  const count = getCartCount();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-4xl font-semibold text-ink mb-8">Tu carrito</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Piezas */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const product = item.product;
            const unavailable = product && !product.isAvailable;

            return (
              <div key={item.id} className="card flex items-center gap-4">
                <img
                  src={getProductImage(product)}
                  alt={product?.title}
                  className={`w-24 h-24 object-cover rounded-lg bg-cream ${unavailable ? 'opacity-50' : ''}`}
                />

                <div className="flex-1 min-w-0">
                  <h3 className="font-sans font-semibold text-sm uppercase tracking-wide text-ink truncate">
                    {product?.title}
                  </h3>
                  <p className="text-gray-500 text-xs mt-1">{getDetails(product)}</p>
                  {unavailable ? (
                    <p className="mt-2 text-xs font-semibold text-red-600">
                      Esta pieza ya no está disponible. Quítala para continuar.
                    </p>
                  ) : (
                    <p className="mt-2 font-semibold text-ink">{formatPrice(product?.price)}</p>
                  )}
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  aria-label="Quitar del carrito"
                  className="text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Resumen */}
        <div className="lg:col-span-1">
          <div className="card sticky top-28">
            <h2 className="text-2xl font-semibold text-ink mb-4">Resumen</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600 text-sm">
                <span>{count} {count === 1 ? 'pieza' : 'piezas'}</span>
                <span>{formatPrice(getCartTotal())}</span>
              </div>
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Entrega</span>
                <span>Retiro en el local</span>
              </div>
              <div className="border-t border-sand pt-3 flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatPrice(getCartTotal())}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              disabled={hasUnavailable}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Finalizar pedido
            </button>
            <p className="text-xs text-gray-500 mt-3 text-center">
              Pagas y recoges tu pieza en nuestro local.
            </p>

            <button onClick={() => navigate('/catalogo')} className="w-full btn-secondary mt-3">
              Seguir viendo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

