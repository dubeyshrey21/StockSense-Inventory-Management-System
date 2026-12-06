import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MoreVertical, Pencil, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Badge, Empty, Menu, Modal, Pager, Panel, ProductIcon, useToast } from '../ui';
import ProductModal from '../ProductModal';
import SaleModal from '../SaleModal';
import { STOCK_LABEL, STOCK_TONE, inr, marginPct, skuOf, stockState } from '../lib';

const PAGE = 8;

export default function Inventory() {
  const { products, refresh } = useData();
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const filter = sp.get('filter') || 'all';
  const [cat, setCat] = useState('All');
  const [page, setPage] = useState(1);
  const [edit, setEdit] = useState(null);
  const [saleFor, setSaleFor] = useState(null);
  const [del, setDel] = useState(null);

  const setParam = (k, v) => {
    const n = new URLSearchParams(sp);
    v && v !== 'all' ? n.set(k, v) : n.delete(k);
    setSp(n, { replace: true }); setPage(1);
  };

  const cats = useMemo(() => {
    const m = {};
    products.forEach((p) => { const c = p.category || 'Other'; m[c] = (m[c] || 0) + 1; });
    return Object.entries(m).sort();
  }, [products]);

  const list = products.filter((p) =>
    (cat === 'All' || (p.category || 'Other') === cat) &&
    (filter === 'all' || (filter === 'low' ? stockState(p) !== 'ok' : stockState(p) === filter)) &&
    (!q || (p.name + ' ' + (p.category || '')).toLowerCase().includes(q.toLowerCase())));
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const rows = list.slice((cur - 1) * PAGE, cur * PAGE);

  const remove = async () => {
    try { await api.del(`/api/products/${del.id}`); await refresh(); toast('Product deleted'); }
    catch (e) { toast(e.status === 500 ? 'This product has sales history, so it can’t be deleted. Set its stock to 0 instead.' : e.message, 'bad'); }
    setDel(null);
  };

  return (
    <div className="split">
      <aside className="card cats">
        <h3>Categories</h3>
        {[['All', products.length], ...cats].map(([c, n]) => (
          <button key={c} className={cat === c ? 'on' : ''} onClick={() => { setCat(c); setPage(1); }}>{c}<em>{n}</em></button>
        ))}
      </aside>

      <Panel title={cat === 'All' ? 'All products' : cat} sub={`${list.length} item${list.length === 1 ? '' : 's'}`}
        action={<button className="btn primary" onClick={() => setEdit({})}><Plus size={16} />Add product</button>}>
        <div className="toolbar">
          <div className="search wide"><Search size={16} /><input value={q} onChange={(e) => setParam('q', e.target.value)} placeholder="Search by name or category…" aria-label="Search products" /></div>
          <select className="input" value={filter} onChange={(e) => setParam('filter', e.target.value)} aria-label="Filter by stock">
            <option value="all">All stock levels</option><option value="low">Needs attention</option>
            <option value="ok">In stock</option><option value="out">Out of stock</option>
          </select>
        </div>
        {rows.length === 0 ? <Empty title="No products match" text="Try a different search, category or stock filter." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Category</th><th className="r">Cost</th><th className="r">Price</th><th className="r">Margin</th><th>Warranty</th><th>Supplier</th><th className="r">Stock</th><th /></tr></thead>
              <tbody>
                {rows.map((p) => {
                  const st = stockState(p);
                  return (
                    <tr key={p.id}>
                      <td><div className="prod"><ProductIcon category={p.category} src={p.imageUrl} /><div><b>{p.name}</b><small>{skuOf(p)}</small></div></div></td>
                      <td>{p.category || '—'}</td>
                      <td className="r">{inr(p.costPrice)}</td><td className="r">{inr(p.sellingPrice)}</td>
                      <td className="r">{marginPct(p).toFixed(0)}%</td>
                      <td>{p.warrantyMonths ? `${p.warrantyMonths} mo` : '—'}</td>
                      <td>{p.supplier?.name || '—'}</td>
                      <td className="r"><Badge tone={STOCK_TONE[st]}>{st === 'out' ? STOCK_LABEL[st] : `${p.stock} pcs.`}</Badge></td>
                      <td className="r">
                        <Menu label={`Actions for ${p.name}`} trigger={<MoreVertical size={18} />}>
                          <button className="menu-item" onClick={() => setEdit(p)}><Pencil size={15} />Edit</button>
                          <button className="menu-item" disabled={p.stock <= 0} onClick={() => setSaleFor(p.id)}><ShoppingCart size={15} />Record sale</button>
                          <button className="menu-item danger" onClick={() => setDel(p)}><Trash2 size={15} />Delete</button>
                        </Menu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={cur} pages={pages} onChange={setPage} />
      </Panel>

      {edit && <ProductModal product={edit} onClose={() => setEdit(null)} />}
      {saleFor && <SaleModal productId={saleFor} onClose={() => setSaleFor(null)} />}
      {del && (
        <Modal title="Delete product?" onClose={() => setDel(null)} width={420}>
          <p className="pad">“{del.name}” will be removed from your inventory. This can’t be undone.</p>
          <div className="actions"><button className="btn ghost" onClick={() => setDel(null)}>Keep it</button><button className="btn danger" onClick={remove}>Delete product</button></div>
        </Modal>
      )}
    </div>
  );
}
