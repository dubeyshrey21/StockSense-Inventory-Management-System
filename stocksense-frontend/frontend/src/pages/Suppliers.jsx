import { useState } from 'react';
import { Clock, Phone, Plus, Truck } from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Empty, Field, Modal, Panel, useToast } from '../ui';
import { inr } from '../lib';

export default function Suppliers() {
  const { suppliers, products, refresh } = useData();
  const [adding, setAdding] = useState(false);
  const maxLead = Math.max(1, ...suppliers.map((s) => s.leadTimeDays));

  return (
    <>
      <Panel title="Suppliers" sub="Shorter lead time means faster restocking" action={<button className="btn primary" onClick={() => setAdding(true)}><Plus size={16} />Add supplier</button>}>
        {suppliers.length === 0 ? <Empty title="No suppliers yet" text="Add a supplier, then link products to it so reorder advice can use its lead time." /> : (
          <div className="cards">
            {suppliers.map((s) => {
              const mine = products.filter((p) => p.supplier?.id === s.id);
              return (
                <article key={s.id} className="card sup">
                  <div className="sup-head"><span className="picon" style={{ '--h': 250, width: 42, height: 42 }}><Truck size={20} /></span><h4>{s.name}</h4></div>
                  <p><Phone size={14} />{s.phone || 'No phone saved'}</p>
                  <p><Clock size={14} />{s.leadTimeDays} day{s.leadTimeDays === 1 ? '' : 's'} to deliver</p>
                  <div className="bar"><i style={{ width: (s.leadTimeDays / maxLead) * 100 + '%' }} /></div>
                  <small>{mine.length} product{mine.length === 1 ? '' : 's'} · {inr(mine.reduce((a, p) => a + p.stock * p.costPrice, 0))} of stock</small>
                </article>
              );
            })}
          </div>
        )}
      </Panel>
      {adding && <SupplierModal onClose={() => setAdding(false)} onSaved={refresh} />}
    </>
  );
}

function SupplierModal({ onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ name: '', phone: '', leadTimeDays: 7 });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Supplier name is required.');
    try { await api.post('/api/suppliers', { ...f, name: f.name.trim(), leadTimeDays: +f.leadTimeDays || 7 }); await onSaved(); toast('Supplier added'); onClose(); }
    catch (ex) { setErr(ex.message); }
  };
  return (
    <Modal title="Add supplier" onClose={onClose} width={440}>
      <form className="form" onSubmit={submit}>
        <Field label="Supplier name"><input className="input" value={f.name} onChange={set('name')} autoFocus /></Field>
        <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} /></Field>
        <Field label="Delivery lead time (days)"><input className="input" type="number" min="1" value={f.leadTimeDays} onChange={set('leadTimeDays')} /></Field>
        {err && <p className="form-error" role="alert">{err}</p>}
        <div className="actions"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary">Add supplier</button></div>
      </form>
    </Modal>
  );
}
