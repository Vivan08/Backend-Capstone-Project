import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartService, wishlistService } from '../services/shopService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const ShopCtx = createContext(null);
export const useShop = () => useContext(ShopCtx);
const EMPTY_CART = { items: [], subtotal: 0, count: 0 };

// Cart and wishlist live in MongoDB per user; this context only caches the latest server copy.
export function ShopProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [wishIds, setWishIds] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [loadedFor, setLoadedFor] = useState();
  const cartLoaded = loadedFor === (user?._id ?? null);

  const refresh = useCallback(async () => {
    if (!user || user.role !== 'customer') { setCart(EMPTY_CART); setWishIds([]); setLoadedFor(user?._id ?? null); return; }
    setCartLoading(true);
    try {
      const [c, w] = await Promise.all([cartService.get(), wishlistService.ids()]);
      setCart(c.cart);
      setWishIds(w.ids);
    } catch { /* pages show their own error states */ } finally { setCartLoading(false); setLoadedFor(user._id); }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const run = async (fn, successMsg) => {
    try {
      const data = await fn();
      if (data.cart) setCart(data.cart);
      if (successMsg) toast.success(successMsg);
      return true;
    } catch (e) {
      toast.error(e.message);
      return false;
    }
  };

  const value = {
    cart, wishIds, cartLoading, cartLoaded, refresh,
    addToCart: (productId, qty = 1, variant = '') => run(() => cartService.add(productId, qty, variant), 'Added to cart'),
    updateQty: (itemId, qty) => run(() => cartService.update(itemId, qty)),
    removeItem: (itemId) => run(() => cartService.remove(itemId), 'Item removed from cart'),
    clearCart: () => run(() => cartService.clear(), 'Cart cleared'),
    toggleWish: async (productId) => {
      try {
        const d = await wishlistService.toggle(productId);
        setWishIds(d.ids);
        toast.success(d.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist');
        return true;
      } catch (e) { toast.error(e.message); return false; }
    },
  };
  return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
}
