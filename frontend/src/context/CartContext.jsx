import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
const STORAGE_KEY = 'lexmi_steels_enquiry_cart_v1';

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const addItem = (item) => {
    const cartKey = `${item.product?._id || item.productSnapshot?.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setItems((prev) => [...prev, { ...item, cartKey }]);
    toast.success(`${item.productSnapshot?.name || 'Item'} added to Enquiry Cart`);
  };

  const updateItem = (cartKey, updates) => {
    setItems((prev) =>
      prev.map((item) => (item.cartKey === cartKey ? { ...item, ...updates } : item))
    );
  };

  const removeItem = (cartKey) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
    toast.success('Removed from Enquiry Cart');
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const totalAreaSqft = items.reduce((sum, item) => sum + (Number(item.areaSqft) || 0), 0);
  const totalEstimatedAmount = items.reduce(
    (sum, item) => sum + (Number(item.estimatedAmount) || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateItem,
        removeItem,
        clearCart,
        totalItems,
        totalAreaSqft,
        totalEstimatedAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
