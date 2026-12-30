import { useMemo, useState } from 'react';
import {
  Search, MessageCircle, Clock, MapPin, Mail, Phone,
} from 'lucide-react';
import { useAdminOrders } from '../hooks/useAdminOrders';
import '../sass/Orders.scss';

// ----- Avance de un pedido ya pagado -----
const FULFILLMENT = [
  { value: 'to_prepare', label: 'Por preparar' },
  { value: 'preparing', label: 'Preparando' },
  { value: 'shipped', label: 'Enviado' },
  { value: 'delivered', label: 'Entregado' },
];
const getFulfillment = (order) => order.fulfillmentStatus || 'to_prepare';

const TABS = [
  { id: 'pending', label: 'Pendientes de pago' },
  { id: 'prepare', label: 'Para preparar' },
  { id: 'shipped', label: 'Enviados' },
  { id: 'done', label: 'Entregados' },
  { id: 'cancelled', label: 'Cancelados' },
  { id: 'all', label: 'Todos' },
];

const EMPTY_MESSAGES = {
  pending: 'No hay pedidos esperando confirmación de pago.',
  prepare: 'No hay pedidos para preparar.',
  shipped: 'No hay pedidos en camino.',
  done: 'Todavía no hay pedidos entregados.',
  cancelled: 'No hay pedidos cancelados.',
  all: 'Todavía no hay pedidos.',
};

// ----- Formatos -----
const money = (n) => `$${Number(n || 0).toLocaleString('es-AR')}`;

const formatDate = (ts) => {
  const date = ts?.toDate ? ts.toDate() : ts?.seconds ? new Date(ts.seconds * 1000) : null;
  if (!date) return 'Sin fecha';
  return date.toLocaleString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

const methodLabel = (method) => {
  const labels = { transfer: 'Transferencia', mercadopago: 'Mercado Pago', mp: 'Mercado Pago' };
  return labels[method] || method || 'Sin método';
};

// Arma el link de WhatsApp a partir del teléfono que cargó el comprador
const whatsappLink = (phone, text) => {
  let digits = String(phone || '').replace(/\D/g, '').replace(/^0+/, '');
  if (digits.length < 8) return null;
  if (!digits.startsWith('54')) digits = `549${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

// Cómo se entrega: tipo y, si hay, el punto elegido
const entregaInfo = (entrega) => {
  if (!entrega) return null;
  const tipos = { domicilio: 'Envío a domicilio', punto: 'Punto de entrega', retiro: 'Retiro en persona' };
  const punto = entrega.punto;
  const detalle =
    typeof punto === 'string'
      ? punto
      : punto?.nombre || punto?.name || punto?.label || punto?.direccion || punto?.address || '';
  return { tipo: tipos[entrega.tipo] || entrega.tipo || 'Entrega', detalle };
};

// ----- Tarjeta de un pedido -----
const OrderCard = ({ order, busy, onConfirm, onReject, onFulfillment }) => {
  const buyer = order.buyer || {};
  const items = order.items || [];
  const shortId = order.id.slice(0, 8);
  const fullName = `${buyer.firstName || ''} ${buyer.lastName || ''}`.trim() || 'Sin nombre';

  const isPending = order.status === 'pending_payment';
  const isPaid = order.status === 'paid';
  const fulfillment = getFulfillment(order);
  const statusKey = isPending ? 'pending_payment' : isPaid ? fulfillment : 'cancelled';
  const statusLabel = isPending
    ? 'Pendiente de pago'
    : isPaid
      ? FULFILLMENT.find((f) => f.value === fulfillment)?.label
      : 'Cancelado';

  const envio = entregaInfo(order.entrega);
  const subtotal = order.subtotal ?? items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const costoEnvio = order.costoEnvio ?? order.entrega?.costo ?? 0;

  const mensajes = {
    pending_payment: `Hola ${buyer.firstName || ''}! Te escribo por tu pedido #${shortId} de Metele Stickers.`,
    to_prepare: `Hola ${buyer.firstName || ''}! Recibimos tu pago del pedido #${shortId}. Ya lo vamos a preparar. Gracias por tu compra!`,
    preparing: `Hola ${buyer.firstName || ''}! Estamos preparando tu pedido #${shortId}.`,
    shipped: `Hola ${buyer.firstName || ''}! Tu pedido #${shortId} ya fue enviado.`,
    delivered: `Hola ${buyer.firstName || ''}! Tu pedido #${shortId} figura como entregado. Gracias por tu compra!`,
    cancelled: `Hola ${buyer.firstName || ''}! Te escribo por tu pedido #${shortId} de Metele Stickers.`,
  };
  const waLink = whatsappLink(buyer.phone, mensajes[statusKey]);

  const cardKind = isPending ? 'pending' : isPaid ? 'paid' : 'cancelled';
  const activeIndex = FULFILLMENT.findIndex((f) => f.value === fulfillment);

  return (
    <article className={`orders__card orders__card--${cardKind}`}>
      <header className="orders__card-header">
        <div className="orders__card-meta">
          <span className="orders__id">#{shortId}</span>
          <span className="orders__method-badge">{methodLabel(order.paymentMethod)}</span>
          <span className={`orders__status-badge orders__status-badge--${statusKey}`}>{statusLabel}</span>
        </div>
        <span className="orders__total">{money(order.total)}</span>
      </header>

      <p className="orders__date">
        <Clock size={14} aria-hidden="true" /> {formatDate(order.createdAt)}
      </p>

      <div className="orders__columns">
        {/* Quién compró */}
        <div className="orders__block">
          <h4>Comprador</h4>
          <p className="orders__name">{fullName}</p>
          {buyer.email && (
            <p className="orders__line"><Mail size={14} aria-hidden="true" /> {buyer.email}</p>
          )}
          {buyer.phone && (
            <p className="orders__line"><Phone size={14} aria-hidden="true" /> {buyer.phone}</p>
          )}
          {waLink && (
            <a className="orders__wa" href={waLink} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" /> Escribirle por WhatsApp
            </a>
          )}
        </div>

        {/* Cómo y adónde se entrega */}
        <div className="orders__block">
          <h4>Entrega</h4>
          {envio ? (
            <>
              <p className="orders__name">{envio.tipo}</p>
              {envio.detalle && <p className="orders__line">{envio.detalle}</p>}
            </>
          ) : (
            <p className="orders__line orders__line--muted">Sin datos de entrega</p>
          )}
          {buyer.address && (
            <p className="orders__line">
              <MapPin size={14} aria-hidden="true" />
              {buyer.address}, {buyer.city} (CP {buyer.zipCode})
            </p>
          )}
        </div>
      </div>

      {/* Qué compró */}
      <div className="orders__items">
        {items.map((item) => (
          <div key={item.id} className="orders__item-row">
            <span>{item.name} x{item.quantity}</span>
            <span>{money(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="orders__item-row orders__item-row--sub">
          <span>Subtotal</span>
          <span>{money(subtotal)}</span>
        </div>
        <div className="orders__item-row orders__item-row--sub">
          <span>Envío</span>
          <span>{costoEnvio > 0 ? money(costoEnvio) : 'Sin costo'}</span>
        </div>
      </div>

      {/* Acciones según el estado */}
      {isPending && (
        <div className="orders__actions">
          <button
            type="button"
            className="orders__btn orders__btn--confirm"
            onClick={() => onConfirm(order)}
            disabled={busy}
          >
            {busy ? 'Confirmando...' : 'Confirmar pago'}
          </button>
          <button
            type="button"
            className="orders__btn orders__btn--reject"
            onClick={() => onReject(order)}
            disabled={busy}
          >
            Cancelar pedido
          </button>
        </div>
      )}

      {isPaid && (
        <>
          <p className="orders__steps-title">Avance del pedido</p>
          <div className="orders__steps" role="group" aria-label="Avance del pedido">
            {FULFILLMENT.map(({ value, label }, index) => {
              const state = index === activeIndex ? 'active' : index < activeIndex ? 'done' : '';
              return (
                <button
                  key={value}
                  type="button"
                  className={`orders__step ${state ? `orders__step--${state}` : ''}`}
                  onClick={() => onFulfillment(order.id, value)}
                  disabled={busy}
                  aria-pressed={index === activeIndex}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </article>
  );
};

// ----- Pantalla -----
export const Orders = () => {
  const { orders, loading, actionError, confirmOrder, rejectOrder, updateFulfillment } =
    useAdminOrders();
  const [tab, setTab] = useState(null);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  const groups = useMemo(() => {
    const paid = orders.filter((o) => o.status === 'paid');
    return {
      pending: orders.filter((o) => o.status === 'pending_payment'),
      prepare: paid.filter((o) => ['to_prepare', 'preparing'].includes(getFulfillment(o))),
      shipped: paid.filter((o) => getFulfillment(o) === 'shipped'),
      done: paid.filter((o) => getFulfillment(o) === 'delivered'),
      cancelled: orders.filter((o) => o.status === 'cancelled'),
      all: orders,
    };
  }, [orders]);

  // Al entrar, se abre la pestaña con trabajo pendiente
  const activeTab = tab ?? (groups.pending.length > 0 ? 'pending' : 'prepare');

  const visibleOrders = useMemo(() => {
    // En "pendientes" y "para preparar" el más viejo va primero, para atenderlos en orden
    const base = ['pending', 'prepare'].includes(activeTab)
      ? [...groups[activeTab]].reverse()
      : groups[activeTab];
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter((o) =>
      [o.id, o.buyer?.firstName, o.buyer?.lastName, o.buyer?.email, o.buyer?.phone]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [groups, activeTab, search]);

  const run = async (orderId, action) => {
    setBusyId(orderId);
    await action();
    setBusyId(null);
  };

  const handleConfirm = (order) => {
    const nombre = `${order.buyer?.firstName || ''} ${order.buyer?.lastName || ''}`.trim();
    const ok = window.confirm(
      `¿Confirmar el pago de ${money(order.total)} de ${nombre || 'este pedido'}? Se va a descontar el stock.`
    );
    if (ok) run(order.id, () => confirmOrder(order.id));
  };

  const handleReject = (order) => {
    if (!window.confirm('¿Cancelar este pedido? No se va a descontar stock.')) return;
    run(order.id, () => rejectOrder(order.id));
  };

  const handleFulfillment = (orderId, value) => run(orderId, () => updateFulfillment(orderId, value));

  if (loading) {
    return (
      <div className="orders">
        <p>Cargando pedidos...</p>
      </div>
    );
  }

  return (
    <div className="orders">
      <div className="orders__header">
        <h2>Pedidos</h2>
        <p>Confirmá los pagos y seguí cada pedido hasta que llegue</p>
      </div>

      {actionError && (
        <div className="orders__alert orders__alert--critical" role="alert">
          <p>{actionError}</p>
        </div>
      )}

      {groups.pending.length > 0 ? (
        <div className="orders__alert orders__alert--warning">
          <p>Tenés {groups.pending.length} pedido(s) pendiente(s) de confirmación de pago</p>
        </div>
      ) : (
        <div className="orders__alert orders__alert--success">
          <p>No hay pedidos pendientes de pago</p>
        </div>
      )}

      <div className="orders__toolbar">
        <label className="orders__search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, mail, teléfono o número de pedido"
            aria-label="Buscar pedidos"
          />
        </label>

        <div className="orders__tabs" role="tablist" aria-label="Estado de los pedidos">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`orders__tab ${activeTab === id ? 'orders__tab--active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
              <span className="orders__tab-count">{groups[id].length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="orders__list">
        {visibleOrders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            busy={busyId === order.id}
            onConfirm={handleConfirm}
            onReject={handleReject}
            onFulfillment={handleFulfillment}
          />
        ))}

        {visibleOrders.length === 0 && (
          <p className="orders__empty">
            {search ? 'No hay pedidos que coincidan con la búsqueda.' : EMPTY_MESSAGES[activeTab]}
          </p>
        )}
      </div>
    </div>
  );
};