import { useState } from 'react';
import { BellRing, LineChart, ShieldCheck, Sun, Moon } from 'lucide-react';
import { useAuth } from '../auth';
import { Field, useTheme } from '../ui';
import { APP_NAME } from '../lib';

export default function Auth() {
  const { loginAdmin, loginCustomer, registerCustomer } = useAuth();
  const [theme, toggleTheme] = useTheme();
  const [who, setWho] = useState('customer');
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', username: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const register = who === 'customer' && mode === 'register';

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (who === 'admin') await loginAdmin(f.username, f.password);
      else if (register) await registerCustomer({ name: f.name, email: f.email, phone: f.phone, password: f.password });
      else await loginCustomer(f.email, f.password);
    } catch (ex) { setErr(ex.message); setBusy(false); }
  };

  return (
    <div className="auth">
      <section className="auth-art">
        <div className="brand"><span className="logo">S</span>{APP_NAME}</div>
        <h2>Know what to stock before the shelf is empty.</h2>
        <ul>
          <li><BellRing size={20} /><span><b>Low stock alerts</b>See what needs reordering the moment it drops.</span></li>
          <li><LineChart size={20} /><span><b>Demand forecast</b>Sales from the last 30 days decide how much to order.</span></li>
          <li><ShieldCheck size={20} /><span><b>Separate logins</b>Shop admins manage stock; customers browse the catalogue.</span></li>
        </ul>
      </section>
      <section className="auth-form">
        <button className="icon-btn theme" onClick={toggleTheme} aria-label="Switch theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <form className="card" onSubmit={submit}>
          <div className="tabs" role="tablist">
            {['customer', 'admin'].map((t) => (
              <button type="button" key={t} role="tab" aria-selected={who === t} className={who === t ? 'on' : ''} onClick={() => { setWho(t); setMode('login'); setErr(''); }}>{t === 'customer' ? 'Customer' : 'Shop admin'}</button>
            ))}
          </div>
          <h3>{who === 'admin' ? 'Admin login' : register ? 'Create your account' : 'Welcome back'}</h3>
          {register && <Field label="Full name"><input className="input" value={f.name} onChange={set('name')} required /></Field>}
          {who === 'admin'
            ? <Field label="Username"><input className="input" value={f.username} onChange={set('username')} autoComplete="username" required /></Field>
            : <Field label="Email"><input className="input" type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></Field>}
          {register && <Field label="Phone (optional)"><input className="input" value={f.phone} onChange={set('phone')} /></Field>}
          <Field label="Password" hint={register ? 'At least 6 characters' : ''}><input className="input" type="password" minLength={register ? 6 : undefined} value={f.password} onChange={set('password')} autoComplete={register ? 'new-password' : 'current-password'} required /></Field>
          {err && <p className="form-error" role="alert">{err}</p>}
          <button className="btn primary full" disabled={busy}>{busy ? 'Please wait…' : who === 'admin' ? 'Log in' : register ? 'Create account' : 'Log in'}</button>
          {who === 'customer' && (
            <p className="switch">{register ? 'Already have an account?' : 'New here?'}{' '}
              <button type="button" className="link" onClick={() => { setMode(register ? 'login' : 'register'); setErr(''); }}>{register ? 'Log in' : 'Create an account'}</button>
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
