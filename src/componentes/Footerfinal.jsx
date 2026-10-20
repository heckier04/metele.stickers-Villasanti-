import React from "react";
import { Link } from "react-router-dom";
import { MessageCircle, ShieldCheck } from "lucide-react";
import "../sass/Footer.scss";

// ⚠️ COMPLETÁ ESTOS DOS DATOS ANTES DE PUBLICAR
// WhatsApp: código de país + 9 + código de área + número, todo junto, sin +, espacios ni guiones.
// Ejemplo para Buenos Aires: 5491123456789
const WHATSAPP_NUMBER = "5491159122844";
// Instagram: solo el usuario, sin @ (lo vi en tu fondo como @metele.stickers, confirmalo)
const INSTAGRAM_USER = "metele.stickers";

const WHATSAPP_MESSAGE = "Hola! Quiero saber mas sobre los stickers";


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
                <Link to="/contacto" className="footer__contact-link footer__contact-link--plain">
                  Formulario de contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            © {new Date().getFullYear()} MeteleStickers. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;