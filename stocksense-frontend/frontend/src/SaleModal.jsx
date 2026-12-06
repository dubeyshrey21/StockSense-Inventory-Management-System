import { useState } from 'react';
import { api } from './api';
import { useData } from './data';
import { Field, Modal, useToast } from './ui';
import { inr } from './lib';

export default function SaleModal({ productId, onClose }) {
  const { products, refresh } = useData();
  const toast = useToast();
  const [pid, setPid] = useState(productId || '');
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const p = products.find((x) => x.id === +pid);

  const submit = async (e) => {
    e.preventDefault();
    if (!p) return setErr('Choose a product.');
    if (!(qty > 0)) return setErr('Quantity must be at least 1.');
    setBusy(true); setErr('');
    try {
      await api.post('/api/sales', { productId: p.id, quantity: +qty });
      await refresh();
      toast(`Sale recorded: ${qty} × ${p.name}`);
      onClose();
    } catch (ex) { setErr(ex.message); setBusy(false); }
  };

  return (
    <Modal title="Record a sale" onClose={onClose} width={460}>
      <form onSubmit={submit} className="form">
        <Field label="Product">
          <select className="input" value={pid} onChange={(e) => setPid(e.target.value)} autoFocus>
            <option value="">Select a product</option>
            {products.map((x) => <option key={x.id} value={x.id} disabled={x.stock <= 0}>{x.name}{x.stock <= 0 ? ' (out of stock)' : ` (${x.stock} left)`}</option>)}
          </select>
        </Field>
        <Field label="Quantity"><input className="input" type="number" min="1" max={p?.stock || undefined} value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
        {p && (
          <div className="sum">
            <div><span>Unit price</span><b>{inr(p.sellingPrice)}</b></div>
            <div><span>Total</span><b>{inr(p.sellingPrice * (qty || 0))}</b></div>
            <div><span>Profit</span><b>{inr((p.sellingPrice - p.costPrice) * (qty || 0))}</b></div>
            <div><span>Stock after</span><b>{p.stock - (+qty || 0)}</b></div>
          </div>
        )}
        {err && <p className="form-error" role="alert">{err}</p>}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Record sale'}</button>
        </div>
      </form>
    </Modal>
  );
}
