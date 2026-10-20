import CartWidget from "./CartWidget";
import Spinner from './Spinner';
import { NavLink } from "react-router-dom";
import { Menu, X, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContextValue';
import { useState, useEffect } from 'react';
import '../sass/NavBar.scss';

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

const OTROS_PRODUCTOS = [
  { to: '/category/por-mayor', label: 'Por mayor' },
  { to: '/category/planchitas', label: 'Planchitas' },
  { to: '/category/personalizados', label: 'Personalizados' },
];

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
      <aside className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-menu__header">
          <span>Menú</span>
          <button type="button" onClick={closeMenu} aria-label="Cerrar menú">
            <X size={26} strokeWidth={2.4} />
          </button>
        </div>

        <ul className="mobile-menu__list">
          <li>
            <NavLink to="/" onClick={closeMenu}>Inicio</NavLink>
          </li>

          {/* Especiales */}
          <li>
            <button
              type="button"
              className="mobile-menu__toggle"
              onClick={() => toggleSection('especiales')}
              aria-expanded={openSection === 'especiales'}
            >
              Especiales
              <ChevronDown size={20} className={openSection === 'especiales' ? 'rotated' : ''} />
            </button>
            <ul className={`mobile-menu__sub ${openSection === 'especiales' ? 'open' : ''}`}>
              {ESPECIALES.map(({ to, label }) => (
                <li key={to}><NavLink to={to} onClick={closeMenu}>{label}</NavLink></li>
              ))}
            </ul>
          </li>

          {/* Productos */}
          <li>
            <button
              type="button"
              className="mobile-menu__toggle"
              onClick={() => toggleSection('productos')}
              aria-expanded={openSection === 'productos'}
            >
              Productos
              <ChevronDown size={20} className={openSection === 'productos' ? 'rotated' : ''} />
            </button>
            <ul className={`mobile-menu__sub ${openSection === 'productos' ? 'open' : ''}`}>
              {OTROS_PRODUCTOS.map(({ to, label }) => (
                <li key={to}><NavLink to={to} onClick={closeMenu}>{label}</NavLink></li>
              ))}

              {/* Stickers por categoría */}
              <li>
                <button
                  type="button"
                  className="mobile-menu__toggle mobile-menu__toggle--nested"
                  onClick={() => setStickersOpen((v) => !v)}
                  aria-expanded={stickersOpen}
                >
                  Stickers por categoría
                  <ChevronDown size={18} className={stickersOpen ? 'rotated' : ''} />
                </button>
                <ul className={`mobile-menu__sub mobile-menu__sub--nested ${stickersOpen ? 'open' : ''}`}>
                  <li><NavLink to="/categorias" onClick={closeMenu}>Ver todas</NavLink></li>
                  {CATEGORIAS_STICKERS.map(({ to, label }) => (
                    <li key={to}><NavLink to={to} onClick={closeMenu}>{label}</NavLink></li>
                  ))}
                </ul>
              </li>
            </ul>
          </li>

          <li>
            <NavLink to="/contacto" onClick={closeMenu}>Contacto</NavLink>
          </li>
        </ul>
      </aside>
    </>
  );
};

export default NavBar;