export const APP_NAME = 'StockSense';
export const CURRENCY = '₹';

export const inr = (n) => CURRENCY + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
export const skuOf = (p) => 'P-' + String(p.id).padStart(3, '0');
export const stockState = (p) => (p.stock <= 0 ? 'out' : p.stock <= p.reorderLevel ? 'low' : 'ok');
export const marginPct = (p) => (p.sellingPrice > 0 ? ((p.sellingPrice - p.costPrice) / p.sellingPrice) * 100 : 0);

export const STOCK_LABEL = { ok: 'In stock', low: 'Low stock', out: 'Out of stock' };
export const STOCK_TONE = { ok: 'good', low: 'warn', out: 'bad' };
export const FORECAST_LABEL = { REORDER_NOW: 'Reorder now', LOW_STOCK: 'Low stock', NOT_SELLING: 'Not selling', HEALTHY: 'Healthy' };
export const FORECAST_TONE = { REORDER_NOW: 'bad', LOW_STOCK: 'warn', NOT_SELLING: 'muted', HEALTHY: 'good' };

/** Units, revenue and profit per product, built from the sales list. */
export function salesByProduct(sales) {
  const m = {};
  for (const s of sales) {
    const p = s.product;
    const r = m[p.id] || (m[p.id] = { id: p.id, name: p.name, category: p.category || 'Other', units: 0, revenue: 0, profit: 0 });
    r.units += s.quantity;
    r.revenue += s.quantity * s.unitPrice;
    r.profit += (s.unitPrice - p.costPrice) * s.quantity;
  }
  return Object.values(m);
}

export function dailyTrend(sales, days = 30) {
  const map = {};
  for (const s of sales) {
    const r = map[s.saleDate] || (map[s.saleDate] = { revenue: 0, profit: 0 });
    r.revenue += s.quantity * s.unitPrice;
    r.profit += (s.unitPrice - s.product.costPrice) * s.quantity;
  }
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const r = map[key] || { revenue: 0, profit: 0 };
    out.push({ day: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: Math.round(r.revenue), profit: Math.round(r.profit) });
  }
  return out;
}

export const downloadCsv = (name, rows) => {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  URL.revokeObjectURL(a.href);
};
