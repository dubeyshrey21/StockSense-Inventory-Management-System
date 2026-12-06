import { useState } from 'react';
import { api } from './api';
import { useData } from './data';
import { Field, Modal, ProductIcon, useToast } from './ui';
import { inr } from './lib';

/** Add (product = {}) or edit (product = existing) */
export default function ProductModal({ product, onClose }) {
  const { suppliers, products, refresh } = useData();
  const toast = useToast();
  const editing = !!product?.id;
  const [f, setF] = useState({
    name: product?.name || '', category: product?.category || '', stock: product?.stock ?? 0,
    reorderLevel: product?.reorderLevel ?? 5, costPrice: product?.costPrice ?? '', sellingPrice: product?.sellingPrice ?? '',
    warrantyMonths: product?.warrantyMonths ?? 12, imageUrl: product?.imageUrl || '', supplierId: product?.supplier?.id ?? '',
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const profit = (+f.sellingPrice || 0) - (+f.costPrice || 0);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Product name is required.');
    setBusy(true); setErr('');
    const body = {
      name: f.name.trim(), category: f.category.trim(), stock: +f.stock, reorderLevel: +f.reorderLevel,
      costPrice: +f.costPrice || 0, sellingPrice: +f.sellingPrice || 0, warrantyMonths: +f.warrantyMonths || 0, imageUrl: f.imageUrl.trim() || null,
      supplier: f.supplierId ? { id: +f.supplierId } : null,
    };
    try {
      if (editing) await api.put(`/api/products/${product.id}`, body); else await api.post('/api/products', body);
      await refresh();
      toast(editing ? 'Product updated' : 'Product added');
      onClose();
    } catch (ex) { setErr(ex.message); setBusy(false); }
  };

  return (
    <Modal title={editing ? 'Edit product' : 'Add product'} onClose={onClose}>
      <form onSubmit={submit} className="form grid2">
        <div className="span2"><Field label="Product name"><input className="input" value={f.name} onChange={set('name')} placeholder="e.g. Boat Rockerz 450 Headphones" autoFocus /></Field></div>
        <Field label="Category">
          <input className="input" list="cats" value={f.category} onChange={set('category')} placeholder="e.g. Audio" />
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Supplier">
          <select className="input" value={f.supplierId} onChange={set('supplierId')}>
            <option value="">No supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.leadTimeDays} day lead time)</option>)}
          </select>
        </Field>
        <Field label="Stock in hand"><input className="input" type="number" min="0" value={f.stock} onChange={set('stock')} /></Field>
        <Field label="Reorder level" hint="Alert when stock falls to this number"><input className="input" type="number" min="0" value={f.reorderLevel} onChange={set('reorderLevel')} /></Field>
        <Field label={`Cost price (${'₹'})`}><input className="input" type="number" min="0" step="any" value={f.costPrice} onChange={set('costPrice')} /></Field>
        <Field label={`Selling price (${'₹'})`} hint={f.sellingPrice !== '' ? `Profit per unit: ${inr(profit)}` : ''}><input className="input" type="number" min="0" step="any" value={f.sellingPrice} onChange={set('sellingPrice')} /></Field>
        <Field label="Warranty (months)"><input className="input" type="number" min="0" value={f.warrantyMonths} onChange={set('warrantyMonths')} /></Field>
        <div className="span2 imgfield">
          <ProductIcon category={f.category} src={f.imageUrl.trim()} size={64} />
          <Field label="Product image URL" hint="Right-click a product photo online → Copy image address, then paste here"><input className="input" value={f.imageUrl} onChange={set('imageUrl')} placeholder="https://…/headphones.jpg" /></Field>
        </div>
        {err && <p className="form-error span2" role="alert">{err}</p>}
        <div className="actions span2">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add product'}</button>
        </div>
      </form>
    </Modal>
  );
}
