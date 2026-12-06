import { useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useData } from '../data';
import { Badge, Empty, Panel, Stat } from '../ui';
import ProductModal from '../ProductModal';
import { FORECAST_LABEL, FORECAST_TONE, downloadCsv, skuOf } from '../lib';

const PRIORITY = { REORDER_NOW: ['High', 'bad'], LOW_STOCK: ['Medium', 'warn'], NOT_SELLING: ['Low', 'muted'] };
const ORDER = { REORDER_NOW: 0, LOW_STOCK: 1, NOT_SELLING: 2, HEALTHY: 3 };

export default function Forecast() {
  const { forecast, products } = useData();
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [hidden, setHidden] = useState(new Set());
  const [editing, setEditing] = useState(null);

  const count = (s) => forecast.filter((f) => f.status === s).length;
  const healthy = forecast.length ? (count('HEALTHY') / forecast.length) * 100 : 0;
  const rows = forecast
    .filter((f) => (status === 'all' || f.status === status) && (!q || f.productName.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.daysUntilStockout ?? 9999) - (b.daysUntilStockout ?? 9999));
  const recs = forecast.filter((f) => f.status !== 'HEALTHY' && !hidden.has(f.productId))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.daysUntilStockout ?? 9999) - (b.daysUntilStockout ?? 9999));
  const prod = (id) => products.find((p) => p.id === id);

  const exportCsv = () => downloadCsv('demand-forecast.csv', [
    ['Product', 'Current stock', 'Avg daily sales', 'Days until stockout', 'Suggested reorder qty', 'Status'],
    ...rows.map((f) => [f.productName, f.currentStock, f.avgDailySales, f.daysUntilStockout ?? '', f.suggestedReorderQty, FORECAST_LABEL[f.status]]),
  ]);

  return (
    <>
      <p className="lead">Forecast uses the last 30 days of sales. Reorder quantity covers the supplier’s lead time plus a 7-day safety buffer.</p>
      <div className="stats">
        <Stat label="Healthy stock" value={healthy.toFixed(0) + '%'} bar={healthy} sub={`${count('HEALTHY')} of ${forecast.length} products`} />
        <Stat tone="bad" label="Reorder now" value={count('REORDER_NOW')} sub="Stock ends before delivery" />
        <Stat tone="warn" label="Low stock" value={count('LOW_STOCK')} sub="At or below reorder level" />
        <Stat label="Not selling" value={count('NOT_SELLING')} sub="No sales in 30 days" />
      </div>

      <div className="grid-main">
        <Panel title="Product forecast" sub="Current stock against expected demand" action={<button className="btn ghost" onClick={exportCsv}><Download size={16} />Export CSV</button>}>
          <div className="toolbar">
            <div className="search wide"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search forecast" /></div>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
              <option value="all">All statuses</option>
              {Object.entries(FORECAST_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {rows.length === 0 ? <Empty title="Nothing to show" text="No products match this filter." /> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Product</th><th className="r">In stock</th><th className="r">Sold per day</th><th className="r">Days left</th><th className="r">Reorder qty</th><th>Status</th></tr></thead>
                <tbody>
                  {rows.map((f) => (
                    <tr key={f.productId}>
                      <td><b>{f.productName}</b><small>{prod(f.productId) ? skuOf(prod(f.productId)) : ''}</small></td>
                      <td className="r">{f.currentStock}</td><td className="r">{f.avgDailySales}</td>
                      <td className="r">{f.daysUntilStockout ?? '—'}</td>
                      <td className="r">{f.suggestedReorderQty > 0 ? <b>{f.suggestedReorderQty}</b> : '—'}</td>
                      <td><Badge tone={FORECAST_TONE[f.status]}>{FORECAST_LABEL[f.status]}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Reorder recommendations" sub="Most urgent first" className="recs">
          {recs.length === 0 ? <Empty title="You’re all set" text="No product needs action right now." /> : (
            <ul>
              {recs.map((f) => {
                const p = prod(f.productId); const lead = p?.supplier?.leadTimeDays;
                const [pr, tone] = PRIORITY[f.status];
                return (
                  <li key={f.productId}>
                    <div className="rec-top"><Badge tone={tone}>{pr}</Badge><b>{f.productName}</b></div>
                    <p>
                      {f.status === 'REORDER_NOW' && `Order ${f.suggestedReorderQty} units now. Stock lasts about ${f.daysUntilStockout} days${lead ? `, delivery takes ${lead}` : ''}.`}
                      {f.status === 'LOW_STOCK' && `Only ${f.currentStock} left, at or below the reorder level. Suggested order: ${f.suggestedReorderQty} units.`}
                      {f.status === 'NOT_SELLING' && `No sales in the last 30 days with ${f.currentStock} in stock. Consider a discount or bundle.`}
                    </p>
                    <div className="rec-actions">
                      {p && <button className="btn ghost sm" onClick={() => setEditing(p)}>Update stock</button>}
                      <button className="btn ghost sm" onClick={() => setHidden(new Set(hidden).add(f.productId))}>Dismiss</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
      {editing && <ProductModal product={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
