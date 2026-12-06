import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, IndianRupee, Package, Plus, RefreshCw } from 'lucide-react';
import { useData } from '../data';
import { Badge, Empty, Panel, ProductIcon, Stat } from '../ui';
import ProductModal from '../ProductModal';
import { STOCK_LABEL, STOCK_TONE, inr, salesByProduct, skuOf, stockState } from '../lib';

export const levelPct = (p) => Math.min(100, (p.stock / Math.max(1, p.reorderLevel * 3)) * 100);

export default function Dashboard() {
  const { products, forecast, sales } = useData();
  const [adding, setAdding] = useState(false);
  const low = useMemo(() => products.filter((p) => stockState(p) !== 'ok').sort((a, b) => a.stock - b.stock), [products]);
  const value = products.reduce((s, p) => s + p.stock * p.costPrice, 0);
  const reorder = forecast.filter((f) => f.status === 'REORDER_NOW').length;
  const categories = new Set(products.map((p) => p.category)).size;
  const rows = [...products].sort((a, b) => a.stock - a.reorderLevel - (b.stock - b.reorderLevel)).slice(0, 6);
  const movers = salesByProduct(sales).sort((a, b) => b.units - a.units).slice(0, 5);

  return (
    <>
      <div className="stats">
        <Stat label="Total products" value={products.length} sub={`${categories} categories`} icon={Package} />
        <Stat label="Stock value (at cost)" value={inr(value)} sub="Money sitting on shelves" icon={IndianRupee} />
        <Stat tone="bad" label="Low stock items" value={low.length} sub={low.length ? 'At or below reorder level' : 'All stocked up'} icon={AlertTriangle} />
        <Stat label="Reorder now" value={reorder} sub="Will run out before restock arrives" icon={RefreshCw} />
      </div>

      <div className="grid-main">
        <Panel title="Product list" sub="Lowest stock first" action={<button className="btn primary" onClick={() => setAdding(true)}><Plus size={16} />Add product</button>}>
          {products.length === 0 ? <Empty title="No products yet" text="Add your first product to start tracking stock." /> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Product</th><th>Category</th><th>SKU</th><th>Stock level</th><th>Status</th><th className="r">Value</th></tr></thead>
                <tbody>
                  {rows.map((p) => {
                    const st = stockState(p);
                    return (
                      <tr key={p.id}>
                        <td><div className="prod"><ProductIcon category={p.category} src={p.imageUrl} /><b>{p.name}</b></div></td>
                        <td>{p.category || '—'}</td><td className="muted">{skuOf(p)}</td>
                        <td><div className="level"><span>{p.stock}</span><div className={'bar ' + STOCK_TONE[st]}><i style={{ width: Math.max(4, levelPct(p)) + '%' }} /></div></div></td>
                        <td><Badge tone={STOCK_TONE[st]}>{STOCK_LABEL[st]}</Badge></td>
                        <td className="r">{inr(p.stock * p.costPrice)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="panel-foot"><Link className="btn ghost" to="/inventory">View all products</Link></div>
        </Panel>

        <div className="stack">
          <Panel title="Low stock alerts" action={<Link className="btn ghost sm" to="/inventory?filter=low">View all</Link>}>
            {low.length === 0 ? <p className="muted pad">Nothing is below its reorder level.</p> : (
              <ul className="alerts">
                {low.slice(0, 5).map((p) => (
                  <li key={p.id}><span className={'pip ' + (p.stock <= 0 ? 'bad' : 'warn')} />{p.name}<em>{p.stock <= 0 ? 'Out of stock' : `${p.stock} left`}</em></li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Top moving products" sub="Units sold, all time">
            {movers.length === 0 ? <Empty title="No sales yet" text="Record a sale to see your best sellers." action={<Link className="btn ghost sm" to="/sales">Go to sales</Link>} /> : (
              <div className="chart" style={{ height: 210 }}>
                <ResponsiveContainer>
                  <BarChart data={movers} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                    <defs><linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style={{ stopColor: 'var(--accent2)' }} /><stop offset="100%" style={{ stopColor: 'var(--accent)' }} /></linearGradient></defs>
                    <XAxis dataKey="name" tickFormatter={(n) => (n.length > 9 ? n.slice(0, 8) + '…' : n)} tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip cursor={{ fill: 'var(--glass-strong)' }} contentStyle={{ background: 'var(--solid)', border: '1px solid var(--line)', borderRadius: 10, color: 'var(--text)' }} formatter={(v) => [v, 'Units sold']} />
                    <Bar dataKey="units" radius={[6, 6, 0, 0]} fill="url(#gBar)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>
        </div>
      </div>
      {adding && <ProductModal product={{}} onClose={() => setAdding(false)} />}
    </>
  );
}
