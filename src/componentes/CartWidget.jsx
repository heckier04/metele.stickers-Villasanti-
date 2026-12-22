import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContextValue';
import '../sass/CartWidget.scss';

const CartWidget = () => {
  const { cartQuantity, setIsOpen } = useCart();

  const quantity = cartQuantity();

  return (
    <button
      type="button"
      className="cart-widget"
      onClick={() => setIsOpen(true)}
      aria-label={quantity > 0 ? `Abrir carrito, ${quantity} productos` : 'Abrir carrito'}
    >
      <ShoppingCart size={30} strokeWidth={2.2} className="cart-icon" />

      {quantity > 0 && (
        <span className="cart-badge">
          {quantity > 99 ? '99+' : quantity}
        </span>
      )}
    </button>
  );
};

export default CartWidget;