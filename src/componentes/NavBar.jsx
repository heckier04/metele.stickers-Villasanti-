import CartWidget from "./CartWidget";
import Spinner from './Spinner';
import { NavLink } from "react-router-dom";
import {
  Menu, X, ChevronDown, Home, Sparkles, Package, MessageCircle,
  ShoppingCart, Bookmark, Palette, FolderOpen, ShieldCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContextValue';
import { useState, useEffect } from 'react';
import '../sass/NavBar.scss';

// Usuario público de Instagram de la tienda (el mismo que usa el footer)
const INSTAGRAM_USER = 'metele.stickers';

// Los links viven en listas, así el menú de escritorio y el de celular
// usan los mismos datos y no hay que cambiar dos veces cada vez que agregás una categoría.
const ESPECIALES = [
  { to: '/category/tornasolados', label: 'Tornasolados' },
  { to: '/category/mas-vendidos', label: 'Más Vendidos' },
  { to: '/category/unicos', label: 'Únicos' },
];

const CATEGORIAS_STICKERS = [
  { to: '/category/animales', label: 'Animales' },
  { to: '/category/anime', label: 'Anime' },
  { to: '/category/deportes', label: 'Deportes' },
  { to: '/category/musica', label: 'Música' },
  { to: '/category/peliculas y series', label: 'Películas y series' },
  { to: '/category/GAMER', label: 'GAMER' },
  { to: '/category/animados', label: 'Animados' },
  { to: '/category/harry potter', label: 'Harry Potter' },
  { to: '/category/argentina', label: 'Argentina' },
  { to: '/category/futbol', label: 'Futbol' },
  { to: '/category/coronados-gloria', label: 'Coronados de Gloria' },
  { to: '/category/aesthetic', label: 'Aesthetic' },
  { to: '/category/musica-nacional', label: 'Música Nacional' },
  { to: '/category/musica-internacional', label: 'Música Internacional' },
  { to: '/category/MARVEL-DC', label: 'MARVEL-DC' },
  { to: '/category/los simpsons', label: 'Los Simpson' },
  { to: '/category/disney', label: 'Disney' },
];

// Cada uno con su ícono, para el panel de celular
const OTROS_PRODUCTOS = [
  { to: '/category/por-mayor', label: 'Por mayor', Icon: ShoppingCart },
  { to: '/category/planchitas', label: 'Planchitas', Icon: Bookmark },
  { to: '/category/personalizados', label: 'Personalizados', Icon: Palette },
];

const IconInstagram = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

// Sección desplegable del panel de celular
const Accordion = ({ id, Icon, label, open, onToggle, children }) => (
  <li>
    <button
      type="button"
      className="mobile-menu__item"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={id}
    >
      <span className="mobile-menu__icon"><Icon size={20} strokeWidth={2.2} /></span>
      <span className="mobile-menu__label">{label}</span>
      <ChevronDown size={20} className={`mobile-menu__chevron ${open ? 'rotated' : ''}`} />
    </button>
    <div id={id} className={`mobile-menu__panel ${open ? 'open' : ''}`}>
      <div className="mobile-menu__clip">
        <div className="mobile-menu__panel-content">{children}</div>
      </div>
    </div>
  </li>
);

const NavBar = () => {
  const { cartQuantity } = useCart();
  const [loading, setLoading] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  // Menú de celular/tablet
  const [menuOpen, setMenuOpen] = useState(false);
  const [openSection, setOpenSection] = useState(null); // 'especiales' | 'productos' | null
  const [stickersOpen, setStickersOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);
  const toggleSection = (name) => setOpenSection((prev) => (prev === name ? null : name));

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, [cartQuantity]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Con el menú abierto: la página de atrás no se scrollea y Escape lo cierra
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <nav className={`nav-container ${isScrolled ? 'scrolled' : ''}`}>
        {/* Botón hamburguesa: solo se ve en celular y tablet */}
        <button
          type="button"
          className="nav-burger"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
        >
          <Menu size={28} strokeWidth={2.4} />
        </button>

        {/* Links izquierda (escritorio) */}
        <ul className="nav-links left">
          <li>
            <NavLink to="/" className="nav-link">Inicio</NavLink>
          </li>
          <li className="dropdown">
            <NavLink to="/especiales" className="nav-link">Especiales</NavLink>
            <ul className="dropdown-menu">
              {ESPECIALES.map(({ to, label }) => (
                <li key={to}><NavLink to={to}>{label}</NavLink></li>
              ))}
            </ul>
          </li>
          <li className="dropdown">
            <NavLink to="/productos" className="nav-link">Productos</NavLink>
            <ul className="dropdown-menu">
              <li className="dropdown">
                <NavLink to="/categorias" className="nav-link">Stickers  </NavLink>
                <ul className="dropdown-menu">
                  {CATEGORIAS_STICKERS.map(({ to, label }) => (
                    <li key={to}><NavLink to={to}>{label}</NavLink></li>
                  ))}
                </ul>
              </li>
              {OTROS_PRODUCTOS.map(({ to, label }) => (
                <li key={to}><NavLink to={to}>{label}</NavLink></li>
              ))}
            </ul>
          </li>
        </ul>

        {/* Logo centrado */}
        <NavLink to="/" className="logo-link">
          <img src="/logo-boceto-02.webp" className="logo" alt="Logo de la tienda" />
        </NavLink>

        {/* Links derecha */}
        <ul className="nav-links right">
          <li className="nav-contact">
            <NavLink to="/contacto" className="nav-link">Contacto</NavLink>
          </li>
          <li>
            {loading ? <Spinner type="dual-ring" size="small" /> : <CartWidget />}
          </li>
        </ul>
      </nav>

      {/* ===== Menú de celular/tablet (panel lateral) ===== */}
      <div
        className={`mobile-overlay ${menuOpen ? 'show' : ''}`}
        onClick={closeMenu}
      />
      <aside className={`mobile-menu ${menuOpen ? 'open' : ''}`} aria-label="Menú principal">
        <div className="mobile-menu__header">
          <NavLink to="/" onClick={closeMenu} className="mobile-menu__brand">
            <img src="/logo-boceto-02.webp" alt="" />
            <span>Metele Stickers</span>
          </NavLink>
          <button type="button" className="mobile-menu__close" onClick={closeMenu} aria-label="Cerrar menú">
            <X size={22} strokeWidth={2.6} />
          </button>
        </div>

        <nav className="mobile-menu__body">
          <ul className="mobile-menu__list">
            <li>
              <NavLink to="/" end onClick={closeMenu} className="mobile-menu__item">
                <span className="mobile-menu__icon"><Home size={20} strokeWidth={2.2} /></span>
                <span className="mobile-menu__label">Inicio</span>
              </NavLink>
            </li>

            {/* Especiales */}
            <Accordion
              id="menu-especiales"
              Icon={Sparkles}
              label="Especiales"
              open={openSection === 'especiales'}
              onToggle={() => toggleSection('especiales')}
            >
              <ul className="mobile-menu__chips">
                {ESPECIALES.map(({ to, label }) => (
                  <li key={to}>
                    <NavLink to={to} onClick={closeMenu} className="mobile-menu__chip">{label}</NavLink>
                  </li>
                ))}
              </ul>
            </Accordion>

            {/* Productos */}
            <Accordion
              id="menu-productos"
              Icon={Package}
              label="Productos"
              open={openSection === 'productos'}
              onToggle={() => toggleSection('productos')}
            >
              <ul className="mobile-menu__links">
                {OTROS_PRODUCTOS.map(({ to, label, Icon }) => (
                  <li key={to}>
                    <NavLink to={to} onClick={closeMenu} className="mobile-menu__sublink">
                      <Icon size={18} strokeWidth={2.2} />
                      <span>{label}</span>
                    </NavLink>
                  </li>
                ))}

                {/* Stickers por categoría: las 17 categorías como botones en dos columnas */}
                <li>
                  <button
                    type="button"
                    className="mobile-menu__sublink"
                    onClick={() => setStickersOpen((v) => !v)}
                    aria-expanded={stickersOpen}
                    aria-controls="menu-stickers"
                  >
                    <FolderOpen size={18} strokeWidth={2.2} />
                    <span>Stickers por categoría</span>
                    <ChevronDown size={18} className={`mobile-menu__chevron ${stickersOpen ? 'rotated' : ''}`} />
                  </button>
                  <div id="menu-stickers" className={`mobile-menu__panel ${stickersOpen ? 'open' : ''}`}>
                    <div className="mobile-menu__clip">
                      <ul className="mobile-menu__chips mobile-menu__chips--spaced">
                        <li className="mobile-menu__chip-all">
                          <NavLink to="/categorias" onClick={closeMenu} className="mobile-menu__chip">
                            Ver todas las categorías
                          </NavLink>
                        </li>
                        {CATEGORIAS_STICKERS.map(({ to, label }) => (
                          <li key={to}>
                            <NavLink to={to} onClick={closeMenu} className="mobile-menu__chip">{label}</NavLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              </ul>
            </Accordion>

            <li>
              <NavLink to="/contacto" onClick={closeMenu} className="mobile-menu__item">
                <span className="mobile-menu__icon"><MessageCircle size={20} strokeWidth={2.2} /></span>
                <span className="mobile-menu__label">Contacto</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="mobile-menu__footer">
          <a
            href={`https://instagram.com/${INSTAGRAM_USER}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconInstagram /> @{INSTAGRAM_USER}
          </a>
          <p>
            <ShieldCheck size={16} strokeWidth={2.2} /> Pagos seguros con Mercado Pago
          </p>
        </div>
      </aside>
    </>
  );
};

export default NavBar;