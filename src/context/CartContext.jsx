import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  // Trae el carrito del servidor; si no hay sesión, lo deja vacío
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }

    try {
      setLoading(true);
      const data = await cartService.getAll();
      setCartItems(data);
    } catch (error) {
      console.error('Error fetching cart:', error);
      toast.error('Error al cargar el carrito');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Agrega una pieza única; el servidor avisa si ya no está disponible
  const addToCart = async (productId) => {
    try {
      await cartService.addToCart(productId);
      await fetchCart();
      toast.success('Pieza agregada al carrito');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error(error.response?.data?.error || 'Error al agregar al carrito');
    }
  };

  const removeFromCart = async (id) => {
    try {
      await cartService.remove(id);
      await fetchCart();
      toast.success('Pieza eliminada del carrito');
    } catch (error) {
      console.error('Error removing from cart:', error);
      toast.error('Error al eliminar del carrito');
    }
  };

  // Suma el precio de cada pieza (no hay cantidades)
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + parseFloat(item.product?.price || 0);
    }, 0);
  };

  // Cantidad de piezas en el carrito
  const getCartCount = () => cartItems.length;

  const value = {
    cartItems,
    loading,
    addToCart,
    removeFromCart,
    fetchCart,
    getCartTotal,
    getCartCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// El hook vive junto al proveedor a propósito (patrón habitual de Context)
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
