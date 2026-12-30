import { useCart } from "../context/CartContextValue";
import '../sass/CheckoutSummary.scss';

const money = (n) => `$${Number(n || 0).toLocaleString("es-AR")}`;

const CheckoutSummary = ({ costoEnvio = 0, tipoEntrega = "domicilio" }) => {
  const { cart, cartTotal } = useCart();

  return (
    <div className="checkout-summary">
      <h3>Resumen del Pedido</h3>
      {cart.map((item) => (
        <div key={item.id} className="checkout-item">
          <span>{item.name} (x{item.quantity})</span>
          <span>{money(item.price * item.quantity)}</span>
        </div>
      ))}

      <div className="checkout-subtotal">
        <span>Subtotal:</span>
        <span>{money(cartTotal())}</span>
      </div>

      <div className="checkout-shipping">
        <span>{tipoEntrega === "domicilio" ? "Envío:" : "Retiro en punto:"}</span>
        <span>{costoEnvio === 0 ? "Gratis" : money(costoEnvio)}</span>
      </div>

      <div className="checkout-total">
        <span>Total:</span>
        <span>{money(cartTotal() + costoEnvio)}</span>
      </div>
    </div>
  );
};

export default CheckoutSummary;