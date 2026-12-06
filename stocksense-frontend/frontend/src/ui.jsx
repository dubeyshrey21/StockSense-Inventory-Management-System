import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  X, Package, Smartphone, Laptop, Headphones, Tv, Camera, Watch, Gamepad2, Cable, Keyboard,
  CheckCircle2, AlertCircle, ChevronLeft, ChevronRight, PackageOpen,
} from 'lucide-react';

/* ---------- theme ---------- */
export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('theme', theme); }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

/* ---------- toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((msg, tone = 'good') => {
    const id = Date.now() + Math.random();
    setItems((a) => [...a, { id, msg, tone }]);
    setTimeout(() => setItems((a) => a.filter((i) => i.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={'toast ' + t.tone}>
            {t.tone === 'good' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}<span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- building blocks ---------- */
export function Modal({ title, onClose, children, width = 560 }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal card" role="dialog" aria-modal="true" aria-label={title} style={{ width: `min(${width}px, 94vw)` }}>
        <header><h3>{title}</h3><button className="icon-btn" aria-label="Close" onClick={onClose}><X size={18} /></button></header>
        {children}
      </div>
    </div>
  );
}

export const Field = ({ label, children, hint }) => (
  <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
);

export const Panel = ({ title, sub, action, children, className = '' }) => (
  <section className={'card panel ' + className}>
    <header><div><h3>{title}</h3>{sub && <p>{sub}</p>}</div>{action}</header>
    {children}
  </section>
);

export const Stat = ({ label, value, sub, tone = '', icon: Icon, bar }) => (
  <div className={'card stat ' + tone}>
    <div className="stat-top"><span>{label}</span>{Icon && <Icon size={18} />}</div>
    <strong>{value}</strong>
    {bar !== undefined && <div className="bar"><i style={{ width: Math.max(2, Math.min(100, bar)) + '%' }} /></div>}
    {sub && <small>{sub}</small>}
  </div>
);

export const Badge = ({ tone = 'muted', children }) => <span className={'badge ' + tone}>{children}</span>;

export const Empty = ({ title, text, action }) => (
  <div className="empty"><PackageOpen size={34} /><h4>{title}</h4>{text && <p>{text}</p>}{action}</div>
);

export const Loading = () => <div className="loading"><span className="spinner" />Loading…</div>;

/* ---------- product icon tile (no images in the backend, so category icons stand in) ---------- */
const ICONS = [
  [/phone|mobile/, Smartphone], [/laptop|computer|tablet|pc/, Laptop], [/head|audio|speaker|ear/, Headphones],
  [/tv|display|monitor/, Tv], [/camera/, Camera], [/watch|wearable/, Watch], [/game|console/, Gamepad2],
  [/key|mouse|periph/, Keyboard], [/cable|charger|accessor|power/, Cable],
];
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export function ProductIcon({ category, size = 40, src }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  if (src && !bad) return <img className="pimg" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} style={{ width: size, height: size }} />;
  const c = (category || '').toLowerCase();
  const Icon = (ICONS.find(([r]) => r.test(c)) || [null, Package])[1];
  return <span className="picon" style={{ width: size, height: size, '--h': hash(c) % 360 }}><Icon size={size * 0.48} /></span>;
}

/* ---------- popup menu (row actions, bell, user) ---------- */
export function Menu({ trigger, label, children, className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const down = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const key = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [open]);
  return (
    <div className={'menu ' + className} ref={ref}>
      <button className="icon-btn" aria-label={label} aria-expanded={open} onClick={() => setOpen((o) => !o)}>{trigger}</button>
      {open && <div className="menu-pop" onClick={() => setOpen(false)}>{children}</div>}
    </div>
  );
}

export function Pager({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
  return (
    <nav className="pager" aria-label="Pages">
      <button disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
      {nums.map((n) => <button key={n} className={n === page ? 'on' : ''} onClick={() => onChange(n)}>{n}</button>)}
      <button disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
    </nav>
  );
}
