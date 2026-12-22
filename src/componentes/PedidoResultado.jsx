import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, CircleX, Clock } from "lucide-react";
import "../sass/PedidoResultado.scss";

// Una sola página que sirve para las tres vueltas de Mercado Pago:
// /pedido-confirmado, /pedido-fallido y /pedido-pendiente
const ESTADOS = {
  confirmado: {
    Icono: CircleCheck,
    titulo: "Tu pago fue aprobado",
    texto:
      "Recibimos tu pedido y lo estamos preparando. Si tenés alguna duda, escribinos desde la página de contacto.",
    primario: { to: "/", label: "Seguir comprando" },
    secundario: { to: "/contacto", label: "Contacto" },
  },
  fallido: {
    Icono: CircleX,
    titulo: "No se pudo completar el pago",
    texto:
      "Revisá los datos de tu tarjeta o probá con otro medio de pago. Tu carrito sigue como lo dejaste.",
    primario: { to: "/cart", label: "Volver al carrito" },
    secundario: { to: "/contacto", label: "Contacto" },
  },
  pendiente: {
    Icono: Clock,
    titulo: "Tu pago está pendiente",
    texto:
      "Mercado Pago todavía está procesando el pago. Cuando se acredite, tu pedido se confirma solo. Si elegiste pagar en efectivo, completá el pago con el cupón que te dieron.",
    primario: { to: "/", label: "Seguir comprando" },
    secundario: { to: "/contacto", label: "Contacto" },
  },
};

export default function PedidoResultado({ estado = "confirmado" }) {
  const [params] = useSearchParams();
  const datos = ESTADOS[estado] || ESTADOS.confirmado;
  const { Icono } = datos;

  // Mercado Pago agrega estos datos a la dirección cuando vuelve al sitio
  const numeroPago = params.get("payment_id") || params.get("collection_id");

  return (
    <section
      className={`pedido-resultado pedido-resultado--${estado}`}
      role="status"
    >
      <Icono className="pedido-resultado__icono" size={64} aria-hidden="true" />
      <h1 className="pedido-resultado__titulo">{datos.titulo}</h1>
      <p className="pedido-resultado__texto">{datos.texto}</p>

      {numeroPago && numeroPago !== "null" && (
        <p className="pedido-resultado__numero">
          Número de pago: <strong>{numeroPago}</strong>
        </p>
      )}

      <div className="pedido-resultado__acciones">
        <Link
          to={datos.primario.to}
          className="pedido-resultado__boton pedido-resultado__boton--primario"
        >
          {datos.primario.label}
        </Link>
        <Link
          to={datos.secundario.to}
          className="pedido-resultado__boton pedido-resultado__boton--secundario"
        >
          {datos.secundario.label}
        </Link>
      </div>
    </section>
  );
}