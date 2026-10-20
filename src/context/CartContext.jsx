import { useEffect, useState } from "react";
import { CartContext } from "./CartContextValue";

export const CartProvider = ({ children }) => {

  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem('carrito');
    return stored ? JSON.parse(stored) : [];
  });

  const [isOpen, setIsOpen] = useState(false);

  // Persistencia
  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(cart));
  }, [cart]);

  // 🛒 AGREGAR
  const addItem = (item, qty = 1) => {
    const exists = cart.find(prod => prod.id === item.id);
    const limite = item.stock ?? Infinity;

    if (exists) {
      setCart(cart.map(prod =>
        prod.id === item.id
          ? { ...prod, quantity: Math.min(prod.quantity + qty, limite) }
          : prod
      ));
    } else {
      setCart([...cart, { ...item, quantity: Math.min(qty, limite) }]);
    }

    setIsOpen(true); // 🔥 abre carrito automáticamente
  };

  // ❌ ELIMINAR
  const removeItem = (id) => {
    setCart(cart.filter(prod => prod.id !== id));
  };

  // 🧹 LIMPIAR
  const clear = () => setCart([]);

  // 🔢 ACTUALIZAR CANTIDAD (+ / -), respetando el stock disponible del producto
  const updateQuantity = (id, amount) => {
    setCart(cart.map(prod => {
      if (prod.id === id) {
        const newQty = prod.quantity + amount;
        if (newQty < 1) return prod; // mínimo 1: para sacarlo del carrito está la ✕

        const limite = prod.stock ?? Infinity; // si el producto no tiene stock cargado, no limita
        if (newQty > limite) return prod; // ya está en el tope, no sube más

        return { ...prod, quantity: newQty };
      }
      return prod;
    }).filter(Boolean));
  };

  // 📊 TOTAL $
  const cartTotal = () =>
    cart.reduce((acc, prod) => acc + prod.price * prod.quantity, 0);

  // 🔢 TOTAL ITEMS
  const cartQuantity = () =>
    cart.reduce((acc, prod) => acc + prod.quantity, 0);

  // 📦 CANTIDAD DE UN ITEM
  const itemQuantity = (id) => {
    const item = cart.find(prod => prod.id === id);
    return item ? item.quantity : 0;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        removeItem,
        clear,
        updateQuantity,
        cartTotal,
        cartQuantity,
        itemQuantity,

        // 🔥 CONTROL DRAWER
        isOpen,
        setIsOpen
      }}
    >
      {children}
    </CartContext.Provider>
  );
};