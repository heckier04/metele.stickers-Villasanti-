import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, CircleX, Clock, MessageCircle } from "lucide-react";
import { useCart } from "../context/CartContextValue";
import { WHATSAPP_NUMBER, DATOS_TRANSFERENCIA } from "../config/tienda";
import "../sass/PedidoResultado.scss";

const money = (n) => `$${Number(n || 0).toLocaleString("es-AR")}`;

// Una sola página que sirve para las tres vueltas de Mercado Pago:
// /pedido-confirmado, /pedido-fallido y /pedido-pendiente
// (y /pedido-pendiente?metodo=transfer, que es lo que se ve al pedir por transferencia)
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

const TRANSFERENCIA = {
  Icono: Clock,
  titulo: "Recibimos tu pedido",
  texto:
    "Falta un paso: hacé la transferencia y mandanos el comprobante por WhatsApp. Cuando lo recibamos, confirmamos tu pedido.",
};

export default function PedidoResultado({ estado = "confirmado" }) {
  const [params] = useSearchParams();
  const { clear } = useCart();

  const esTransferencia = estado === "pendiente" && params.get("metodo") === "transfer";
  const datos = esTransferencia ? { ...ESTADOS.pendiente, ...TRANSFERENCIA } : ESTADOS[estado] || ESTADOS.confirmado;
  const { Icono } = datos;

  // Mercado Pago agrega estos datos a la dirección cuando vuelve al sitio
  const numeroPago = params.get("payment_id") || params.get("collection_id");
  const tieneNumeroPago = numeroPago && numeroPago !== "null";

  // Datos del pedido por transferencia (solo letras y números, por seguridad)
  const pedidoId = (params.get("id") || "").replace(/[^A-Za-z0-9]/g, "");
  const total = Number(params.get("total")) || 0;
  const pedidoCorto = pedidoId.slice(0, 8);

  // Al volver de Mercado Pago con el pago aprobado o pendiente, recién ahí se vacía el carrito.
  // (Si la persona no paga, el carrito sigue como estaba.)
  useEffect(() => {
    if (!esTransferencia && (estado === "confirmado" || estado === "pendiente") && tieneNumeroPago) {
      clear();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hayAlias = Boolean(DATOS_TRANSFERENCIA.alias);
  const mensajeWsp = hayAlias
    ? `Hola! Hice el pedido #${pedidoCorto} por ${money(total)} y ya transferí. Te paso el comprobante.`
    : `Hola! Hice el pedido #${pedidoCorto} por ${money(total)}. ¿Me pasás los datos para transferir?`;
  const linkWsp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensajeWsp)}`;

  return (
    <section
      className={`pedido-resultado pedido-resultado--${estado}`}
      role="status"
    >
      <Icono className="pedido-resultado__icono" size={64} aria-hidden="true" />
      <h1 className="pedido-resultado__titulo">{datos.titulo}</h1>
      <p className="pedido-resultado__texto">{datos.texto}</p>

      {esTransferencia && (
        <div className="pedido-resultado__transferencia">
          {pedidoCorto && (
            <p>Número de pedido: <strong>#{pedidoCorto}</strong></p>
          )}
          {total > 0 && (
            <p>Total a transferir: <strong>{money(total)}</strong></p>
          )}
          {hayAlias ? (
            <>
              <p>Alias: <strong>{DATOS_TRANSFERENCIA.alias}</strong></p>
              {DATOS_TRANSFERENCIA.titular && (
                <p>Titular: <strong>{DATOS_TRANSFERENCIA.titular}</strong></p>
              )}
            </>
          ) : (
            <p>Escribinos por WhatsApp y te pasamos los datos para transferir.</p>
          )}
        </div>
      )}

      {tieneNumeroPago && !esTransferencia && (
        <p className="pedido-resultado__numero">
          Número de pago: <strong>{numeroPago}</strong>
        </p>
      )}

      <div className="pedido-resultado__acciones">
        {esTransferencia ? (
          <a
            href={linkWsp}
            target="_blank"
            rel="noopener noreferrer"
            className="pedido-resultado__boton pedido-resultado__boton--primario"
          >
            <MessageCircle size={18} aria-hidden="true" />
            {hayAlias ? "Enviar comprobante por WhatsApp" : "Pedir los datos por WhatsApp"}
          </a>
        ) : (
          <Link
            to={datos.primario.to}
            className="pedido-resultado__boton pedido-resultado__boton--primario"
          >
            {datos.primario.label}
          </Link>
        )}
        {esTransferencia ? (
          <Link
            to="/"
            className="pedido-resultado__boton pedido-resultado__boton--secundario"
          >
            Seguir comprando
          </Link>
        ) : (
          <Link
            to={datos.secundario.to}
            className="pedido-resultado__boton pedido-resultado__boton--secundario"
          >
            {datos.secundario.label}
          </Link>
        )}
      </div>
    </section>
  );
}