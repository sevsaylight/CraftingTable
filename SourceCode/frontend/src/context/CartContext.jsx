import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'craftingtable_cart';
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    const productId = product.id ?? product.productId;
    const maxStock = Number.isFinite(Number(product.stockQuantity))
      ? Number(product.stockQuantity)
      : Infinity;

    if (!productId || maxStock <= 0) return;

    setItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, maxStock);
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: nextQty, stockQuantity: maxStock }
            : item
        );
      }

      const initialQty = Math.min(Math.max(1, quantity), maxStock);
      return [
        ...prev,
        {
          productId,
          title: product.title,
          authorOrCreator: product.authorOrCreator,
          categoryName: product.categoryName,
          price: Number(product.price),
          imageUrl: product.imageUrl || '',
          stockQuantity: maxStock,
          quantity: initialQty,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.productId !== productId);
      }
      return prev.map((item) => {
        if (item.productId !== productId) return item;
        const maxStock = Number.isFinite(Number(item.stockQuantity))
          ? Number(item.stockQuantity)
          : Infinity;
        return { ...item, quantity: Math.min(quantity, maxStock) };
      });
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalItems, subtotal, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider.');
  }
  return ctx;
}
