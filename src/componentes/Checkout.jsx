// Checkout.jsx
import { useState } from "react";
import CheckoutForm from "./CheckoutForm";
import CheckoutSummary from "./CheckoutSummary";
import { useCart } from "../context/CartContextValue";
import { db } from "../../firebase/firebase";
import { collection, addDoc, doc, getDoc } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import { useNavigate } from "react-router-dom";
import "../sass/checkout.scss";

// Las funciones de pago (createPreference y mercadoPagoWebhook) están en us-central1
const functions = getFunctions(undefined, "us-central1");

const Checkout = () => {
  const { cart, clear } = useCart();
  const navigate = useNavigate();

  // Estado de entrega compartido entre el form y el resumen,
  // así el total del resumen se actualiza en vivo.
  const [entrega, setEntrega] = useState({ tipo: "domicilio", costo: 1500, punto: null });

  const handleCheckoutSubmit = async (formData) => {
    try {
      if (cart.length === 0) {
        alert("No hay productos en el carrito.");
        return;
      }

      // 1. Verificar stock REAL en Firestore antes de crear la orden
      // (el stock del carrito puede estar desactualizado si pasó tiempo
      // desde que se agregó el producto)
      for (let item of cart) {
        const productRef = doc(db, "productos", item.id);
        const productSnap = await getDoc(productRef);

        if (productSnap.exists()) {
          // Es un producto normal: sí controlamos stock
          const stockActual = productSnap.data().stock;
          if (stockActual < item.quantity) {
            alert(`Sin stock suficiente de "${item.name}". Quedan ${stockActual}.`);
            return;
          }
          continue;
        }

        // No está en "productos": puede ser un pack de packsPorMayor
        // (Planchitas comprables por carrito), que no lleva control de stock.
        const packRef = doc(db, "packsPorMayor", item.id);
        const packSnap = await getDoc(packRef);

        if (!packSnap.exists()) {
          alert(`El producto "${item.name}" ya no existe.`);
          return;
        }
        // Si es un pack válido, seguimos sin chequear stock.
      }

      // 2. Crear la orden como PENDIENTE. Todavía NO se toca el stock.
      const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
      const costoEnvio = formData.entrega?.costo ?? 0;

      const orderData = {
        buyer: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode,
        },
        entrega: formData.entrega, // { tipo, costo, punto }
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        subtotal,
        costoEnvio,
        total: subtotal + costoEnvio,
        status: "pending_payment", // pending_payment | paid | cancelled
        paymentMethod: formData.paymentMethod,
        createdAt: new Date(),
      };

      const orderRef = await addDoc(collection(db, "orders"), orderData);

      // 3a. Mercado Pago: se pide el link de pago y se lleva a la persona a pagar.
      // El carrito NO se vacía acá: se vacía cuando vuelve con el pago hecho
      // (ver PedidoResultado). Si no paga, el carrito sigue como estaba.
      if (formData.paymentMethod === "mp") {
        try {
          const crearPreferencia = httpsCallable(functions, "createPreference");
          const { data } = await crearPreferencia({ orderId: orderRef.id });
          if (!data?.initPoint) throw new Error("Mercado Pago no devolvió el link de pago.");
          window.location.href = data.initPoint;
        } catch (mpError) {
          console.error("Error creando el pago en Mercado Pago:", mpError);
          alert(
            "No pudimos conectar con Mercado Pago. Tu carrito sigue como estaba: probá de nuevo en un momento o elegí transferencia."
          );
        }
        return;
      }

      // 3b. Transferencia: el pedido quedó registrado. Se vacía el carrito y se
      // muestra una pantalla con el número de pedido y el botón de WhatsApp para
      // mandar el comprobante (sin ventanas emergentes, que Safari bloquea).
      clear();
      navigate(`/pedido-pendiente?metodo=transfer&id=${orderRef.id}&total=${orderData.total}`);
    } catch (error) {
      console.error("Error procesando el pedido:", error);
      alert("Ocurrió un error al procesar el pedido. Probá de nuevo en un momento.");
    }
  };

  return (
    <div className="checkout-container">
      <CheckoutForm onSubmit={handleCheckoutSubmit} entrega={entrega} setEntrega={setEntrega} />
      <CheckoutSummary costoEnvio={entrega.costo} tipoEntrega={entrega.tipo} />
    </div>
  );
};

export default Checkout;