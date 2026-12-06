import { useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Boxes, TrendingUp, ShoppingCart, Truck, BarChart3, Search, Bell, Menu as MenuIcon, Sun, Moon, LogOut, UserPlus, X } from 'lucide-react';
import { useAuth } from './auth';
import { useData } from './data';
import { api } from './api';
import { Field, Loading, Menu, Modal, useTheme, useToast } from './ui';
import { APP_NAME, stockState } from './lib';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Forecast from './pages/Forecast';
import Sales from './pages/Sales';
import Suppliers from './pages/Suppliers';
import Analytics from './pages/Analytics';

const NAV = [
  ['/', 'Dashboard', LayoutDashboard], ['/inventory', 'Inventory', Boxes], ['/forecast', 'Demand forecast', TrendingUp],
  ['/sales', 'Sales', ShoppingCart], ['/suppliers', 'Suppliers', Truck], ['/analytics', 'Analytics', BarChart3],
];

export default function Shell() {
  const { user, logout } = useAuth();
  const { products, loading, error, refresh } = useData();
  const [theme, toggleTheme] = useTheme();
  const [open, setOpen] = useState(false);
  const [adminModal, setAdminModal] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const { pathname } = useLocation();
  const title = (NAV.find(([p]) => p === pathname) || NAV[0])[1];
  const alerts = products.filter((p) => stockState(p) !== 'ok').sort((a, b) => a.stock - b.stock);

  const search = (e) => { e.preventDefault(); nav(`/inventory?q=${encodeURIComponent(q)}`); };

  return (
    <div className="app">
      <aside className={'side ' + (open ? 'open' : '')}>
        <div className="brand"><span className="logo">S</span>{APP_NAME}<button className="icon-btn close-side" aria-label="Close menu" onClick={() => setOpen(false)}><X size={18} /></button></div>
        <nav onClick={() => setOpen(false)}>
          {NAV.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}><Icon size={18} />{label}</NavLink>
          ))}
        </nav>
        <div className="side-foot">Signed in as<b>{user.name}</b></div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn burger" aria-label="Open menu" onClick={() => setOpen(true)}><MenuIcon size={20} /></button>
          <h1>{title}</h1>
          <form className="search" onSubmit={search} role="search">
            <Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" />
          </form>
          <Menu label="Stock alerts" className="bell" trigger={<><Bell size={18} />{alerts.length > 0 && <i className="dot">{alerts.length}</i>}</>}>
            <div className="menu-head">Stock alerts</div>
            {alerts.length === 0 && <p className="menu-empty">Everything is stocked above its reorder level.</p>}
            {alerts.slice(0, 6).map((p) => (
              <button key={p.id} className="menu-item" onClick={() => nav(`/inventory?q=${encodeURIComponent(p.name)}`)}>
                <span className={'pip ' + (p.stock <= 0 ? 'bad' : 'warn')} />{p.name}<em>{p.stock <= 0 ? 'Out' : `${p.stock} left`}</em>
              </button>
            ))}
          </Menu>
          <Menu label="Account" className="user" trigger={<span className="avatar">{user.name?.[0]?.toUpperCase()}</span>}>
            <div className="menu-head">{user.name}<small>Administrator</small></div>
            <button className="menu-item" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button>
            <button className="menu-item" onClick={() => setAdminModal(true)}><UserPlus size={16} />Add another admin</button>
            <button className="menu-item" onClick={logout}><LogOut size={16} />Log out</button>
          </Menu>
        </header>

        <main className="page">
          {error && <div className="banner" role="alert">{error}<button className="btn ghost sm" onClick={refresh}>Try again</button></div>}
          {loading ? <Loading /> : (
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="forecast" element={<Forecast />} />
              <Route path="sales" element={<Sales />} />
              <Route path="suppliers" element={<Suppliers />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </main>
      </div>
      {adminModal && <AdminModal onClose={() => setAdminModal(false)} />}
    </div>
  );
}

function AdminModal({ onClose }) {
  const toast = useToast();
  const [f, setF] = useState({ name: '', username: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/api/admin/register', f); toast(`Admin "${f.username}" created`); onClose(); }
    catch (ex) { setErr(ex.message); }
  };
  return (
    <Modal title="Add another admin" onClose={onClose} width={420}>
      <form className="form" onSubmit={submit}>
        <Field label="Full name"><input className="input" value={f.name} onChange={set('name')} required autoFocus /></Field>
        <Field label="Username"><input className="input" value={f.username} onChange={set('username')} required /></Field>
        <Field label="Password" hint="At least 6 characters"><input className="input" type="password" minLength={6} value={f.password} onChange={set('password')} required /></Field>
        {err && <p className="form-error" role="alert">{err}</p>}
        <div className="actions"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary">Create admin</button></div>
      </form>
    </Modal>
  );
}
