import { useState } from 'react';
import { LogOut, Moon, Search, ShieldCheck, Sun } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth';
import { Badge, Empty, Loading, Modal, ProductIcon, useTheme } from '../ui';
import { APP_NAME, STOCK_LABEL, STOCK_TONE, inr, stockState } from '../lib';
import { useEffect } from 'react';

/** Customer view: read-only catalogue (the backend only lets customers GET /api/products). */
export default function Store() {
  const { user, logout } = useAuth();
  const [theme, toggleTheme] = useTheme();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [open, setOpen] = useState(null);

  useEffect(() => { api.get('/api/products').then(setProducts).catch((e) => setError(e.message)); }, []);
  const cats = ['All', ...new Set((products || []).map((p) => p.category || 'Other'))];
  const list = (products || []).filter((p) => (cat === 'All' || (p.category || 'Other') === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="store">
      <header className="store-top">
        <div className="brand"><span className="logo">S</span>{APP_NAME}</div>
        <div className="search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search electronics…" aria-label="Search products" /></div>
        <button className="icon-btn" onClick={toggleTheme} aria-label="Switch theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <span className="hello">Hi, {user.name.split(' ')[0]}</span>
        <button className="btn ghost sm" onClick={logout}><LogOut size={15} />Log out</button>
      </header>
      <main className="page">
        <h1 className="store-h">Electronics catalogue</h1>
        <div className="chips">{cats.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
        {error && <div className="banner" role="alert">{error}</div>}
        {!products && !error && <Loading />}
        {products && list.length === 0 && <Empty title="Nothing found" text="Try another search or category." />}
        <div className="cards products">
          {list.map((p) => {
            const st = stockState(p);
            return (
              <button key={p.id} className="card pcard" onClick={() => setOpen(p)}>
                <div className="pcard-art"><ProductIcon category={p.category} src={p.imageUrl} size={150} /></div>
                <small>{p.category || 'Other'}</small>
                <h4>{p.name}</h4>
                <div className="pcard-foot"><strong>{inr(p.sellingPrice)}</strong><Badge tone={STOCK_TONE[st]}>{st === 'low' ? `Only ${p.stock} left` : STOCK_LABEL[st]}</Badge></div>
              </button>
            );
          })}
        </div>
      </main>
      {open && (
        <Modal title={open.name} onClose={() => setOpen(null)} width={440}>
          <div className="detail">
            <ProductIcon category={open.category} src={open.imageUrl} size={200} />
            <strong>{inr(open.sellingPrice)}</strong>
            <Badge tone={STOCK_TONE[stockState(open)]}>{STOCK_LABEL[stockState(open)]}</Badge>
            <dl>
              <dt>Category</dt><dd>{open.category || 'Other'}</dd>
              <dt>Warranty</dt><dd>{open.warrantyMonths ? `${open.warrantyMonths} months` : 'No warranty'}</dd>
            </dl>
            <p className="muted"><ShieldCheck size={14} /> Visit the shop to buy. Online ordering isn’t available yet.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
