import React from "react";
import { Link } from "react-router-dom";
import { MessageCircle, ShieldCheck, Mail, Undo2 } from "lucide-react";
import "../sass/Footer.scss";

// WhatsApp: código de país + 9 + código de área + número, todo junto, sin +, espacios ni guiones.
const WHATSAPP_NUMBER = "5491159122844";
// Instagram: solo el usuario, sin @
const INSTAGRAM_USER = "metele.stickers";

const WHATSAPP_MESSAGE = "¡Hola! Quiero saber más sobre los stickers";

// Mensaje que se arma solo cuando alguien toca el botón de arrepentimiento.
// La persona completa sus datos y lo envía por WhatsApp.
const ARREPENTIMIENTO_MESSAGE =
  "¡Hola! Quiero ejercer mi derecho de arrepentimiento sobre mi compra.\n\n" +
  "Nombre y apellido: \n" +
  "Número de pedido o de pago de Mercado Pago: \n" +
  "Producto: \n" +
  "Fecha de la compra: ";


const IconInstagram = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__grid">
          {/* Marca */}
          <div className="footer__brand">
            <h3 className="footer__logo">Metele Stickers</h3>
            <p className="footer__tagline">
              Stickers de vinilo resistentes y con mucha onda, para ponerle
              personalidad a tus notebooks, celulares y agendas.
            </p>
            <p className="footer__secure">
              <ShieldCheck size={16} strokeWidth={2.2} />
              Pagos seguros con Mercado Pago
            </p>
          </div>

          {/* Navegación */}
          <nav className="footer__col" aria-label="Navegación del sitio">
            <h4>Explorá</h4>
            <ul>
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/categorias">Categorías</Link></li>
              <li><Link to="/category/por-mayor">Por mayor</Link></li>
              <li><Link to="/category/planchitas">Planchitas</Link></li>
              <li><Link to="/category/personalizados">Personalizados</Link></li>
            </ul>
          </nav>

          {/* Contacto */}
          <div className="footer__col">
            <h4>Contacto</h4>
            <ul>
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__contact-link"
                >
                  <MessageCircle size={20} strokeWidth={1.8} />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`https://instagram.com/${INSTAGRAM_USER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__contact-link"
                >
                  <IconInstagram />
                  @{INSTAGRAM_USER}
                </a>
              </li>
              <li>
                <Link to="/contacto" className="footer__contact-link">
                  <Mail size={20} strokeWidth={1.8} />
                  Formulario de contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          {/* Botón de arrepentimiento: abre WhatsApp con el mensaje ya escrito */}
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(ARREPENTIMIENTO_MESSAGE)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="footer__regret"
          >
            <Undo2 size={18} strokeWidth={2.2} />
            Botón de arrepentimiento
          </a>

          <p className="footer__copyright">
            © {new Date().getFullYear()} MeteleStickers. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;