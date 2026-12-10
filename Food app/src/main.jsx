import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import menuData from './menu.js';
import './styles.css';

const money = amount => `₹${amount}`;
const safeId = () => globalThis.crypto?.randomUUID?.() || `demo-${Date.now()}`;
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function App() {
  const [menu, setMenu] = useState(menuData);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [cart, setCart] = useState({});
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const checkoutDialog = useRef(null);
  const confirmDialog = useRef(null);
  const count = Object.values(cart).reduce((sum, value) => sum + value, 0);
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0).map(([id, quantity]) => ({ ...menu.find(item => item.id === id), quantity })).filter(item => item.id);
  const subtotal = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const fee = subtotal === 0 || subtotal >= 499 ? 0 : 29;
  const categories = ['All', ...new Set(menu.map(item => item.category))];
  const dishes = useMemo(() => menu.filter(item => (category === 'All' || item.category === category) && `${item.name} ${item.description}`.toLowerCase().includes(search.trim().toLowerCase())), [menu, category, search]);

  useEffect(() => {
    fetch('/api/menu').then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(data => { setMenu(data.menu); setApiAvailable(true); }).catch(() => setApiAvailable(false));
  }, []);
  useEffect(() => { if (checkoutOpen) checkoutDialog.current?.showModal(); else checkoutDialog.current?.close(); }, [checkoutOpen]);
  useEffect(() => { if (confirmation) confirmDialog.current?.showModal(); else confirmDialog.current?.close(); }, [confirmation]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 1800); return () => clearTimeout(timer); }, [toast]);

  function changeQty(id, amount) { setCart(current => { const next = { ...current, [id]: (current[id] || 0) + amount }; if (next[id] <= 0) delete next[id]; return next; }); }
  function addItem(id) { changeQty(id, 1); setToast('Added a little happiness to your bag'); }
  async function placeOrder(event) {
    event.preventDefault(); setError('');
    const form = new FormData(event.currentTarget);
    const payload = { name: form.get('name'), phone: form.get('phone'), address: form.get('address'), items: entries.map(({ id, quantity }) => ({ id, quantity })) };
    const button = event.currentTarget.querySelector('[type="submit"]'); button.disabled = true;
    try {
      let result;
      if (apiAvailable) {
        const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        result = await response.json(); if (!response.ok) throw new Error(result.error || 'Could not place the order.');
      } else {
        result = { id: safeId(), name: payload.name, items: entries, total: subtotal + fee, status: 'Demo only — not sent to a restaurant' };
      }
      setConfirmation({ ...result, demo: !apiAvailable }); setCheckoutOpen(false); setCart({}); event.currentTarget.reset();
    } catch (failure) { setError(failure.message); }
    finally { button.disabled = false; }
  }

  return <>
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">gf</span><span>goodfood<span className="brand-dot">.</span></span></a><div className="location"><span>DELIVERING TO</span><strong>⌖ &nbsp; Your location <span className="caret">⌄</span></strong></div><button className="bag-button" onClick={() => setCartOpen(true)}>Bag <span>{count}</span></button></header>
    <main id="top"><section className="hero"><div className="hero-copy"><p className="eyebrow">YOUR NEIGHBOURHOOD, ON A PLATE</p><h1>Good food.<br/><em>Good mood.</em></h1><p className="hero-note">The favourites you crave, delivered fresh to your door.</p><a className="hero-cta" href="#menu">Explore the menu <span>↘</span></a></div><div className="hero-art"><div className="sun"/><div className="dish">🍔</div><span className="art-note note-one">made with<br/>extra love ✳</span><span className="art-note note-two">GOOD THINGS<br/>ARE COOKING</span></div></section>
      <section className="restaurant"><div><span className="open-dot"/><strong>Good Food Club</strong><span className="cuisine">Burgers · Pizza · Indian · Asian · Mexican</span></div><div className="restaurant-stats"><span>★ 4.8 <small>rating</small></span><span>◷ 25–35 <small>min</small></span><span>⌖ ₹29 <small>delivery</small></span></div></section>
      <section className="menu-section" id="menu"><div className="section-heading"><div><p className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</p><h2>On the menu<span className="brand-dot">.</span></h2></div><label className="search"><span>⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find your favourite" aria-label="Search menu"/></label></div><div className="filters">{categories.map(item => <button key={item} className={`filter ${item === category ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="menu-grid">{dishes.length ? dishes.map(item => { const x = item.image % 4 * 100 / 3, y = Math.floor(item.image / 4) * 100 / 3; return <article className="food-card" key={item.id}><div className="food-art" role="img" aria-label={item.name} style={{ backgroundImage: "url('/food-grid.png')", backgroundSize: '400% 400%', backgroundPosition: `${x}% ${y}%` }}>{item.veg && <i className="veg" title="Vegetarian"/>}</div><div className="food-info"><div className="food-title"><h3>{item.name}</h3><span className="rating">★ {item.rating}</span></div><p>{item.description}</p><div className="food-foot"><span className="price">{money(item.price)}</span><button className="add" onClick={() => addItem(item.id)}>+ Add</button></div></div></article>; }) : <p className="loading">No dishes found. Try another search.</p>}</div></section>
    </main><footer><a className="brand" href="#top"><span className="brand-mark">gf</span><span>goodfood<span className="brand-dot">.</span></span></a><p>Made for the moments that matter. ✳</p><small>© 2026 Good Food Club</small></footer>
    <aside className={`cart ${cartOpen ? 'open' : ''}`} aria-label="Your bag"><div className="cart-head"><div><p className="eyebrow">THE GOOD STUFF</p><h2>Your bag</h2></div><button className="close" onClick={() => setCartOpen(false)} aria-label="Close bag">×</button></div><div className="cart-items">{entries.length ? entries.map(item => <div className="cart-row" key={item.id}><div><strong>{item.name}</strong><small>{money(item.price)} each</small></div><div className="quantity"><button onClick={() => changeQty(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button><span>{item.quantity}</span><button onClick={() => changeQty(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button></div></div>) : <p className="empty">Your bag is waiting for something delicious.</p>}</div><div className="cart-bottom">{entries.length > 0 && <div className="totals"><div><span>Subtotal</span><span>{money(subtotal)}</span></div><div><span>Delivery</span><span>{fee ? money(fee) : 'Free'}</span></div><div><span>Total</span><span>{money(subtotal + fee)}</span></div></div>}<button className="checkout-button" disabled={!entries.length} onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout <span>→</span></button><p className="checkout-hint">Free delivery on orders over ₹499</p></div></aside><div className={`shade ${cartOpen ? 'show' : ''}`} onClick={() => setCartOpen(false)}/>
    <dialog ref={checkoutDialog} onCancel={() => setCheckoutOpen(false)}><form onSubmit={placeOrder}><button type="button" className="close dialog-close" onClick={() => setCheckoutOpen(false)}>×</button><p className="eyebrow">ALMOST THERE</p><h2>Where to, friend?</h2><p className="dialog-copy">Add your details and we’ll get the kitchen moving.</p><label>Your name<input name="name" required minLength="2" maxLength="80" autoComplete="name" placeholder="Sam Sharma"/></label><label>Phone number<input name="phone" required type="tel" maxLength="18" autoComplete="tel" placeholder="98765 43210"/></label><label>Delivery address<textarea name="address" required minLength="8" maxLength="300" autoComplete="street-address" placeholder="House, street, area, city"/></label><p className="form-error">{error}</p><button className="checkout-button" type="submit">Place order <span>→</span></button></form></dialog>
    <dialog ref={confirmDialog} onCancel={() => setConfirmation(null)}><div className="confirm-body"><div className="confirm-icon">✓</div><p className="eyebrow">{confirmation?.demo ? 'DEMO CHECKOUT' : 'IT’S OFFICIALLY HAPPENING'}</p><h2>{confirmation?.demo ? 'Demo order created' : 'Order confirmed!'}</h2><p>{confirmation?.demo ? `Thanks, ${confirmation.name}! No order was sent to a restaurant.` : `Thanks, ${confirmation?.name}! We’re preparing your order.`}</p><div id="order-summary"><strong>Order #{confirmation?.id?.slice(0, 8).toUpperCase()}</strong><br/>{confirmation?.items?.map(item => <React.Fragment key={item.id}>{item.quantity} × {escape(item.name)}<br/></React.Fragment>)}<br/><strong>Total {money(confirmation?.total || 0)}</strong></div><button className="checkout-button" onClick={() => setConfirmation(null)}>Back to the menu <span>→</span></button></div></dialog><div className={`toast ${toast ? 'show' : ''}`} role="status">{toast}</div>
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
