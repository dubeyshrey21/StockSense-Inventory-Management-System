import { useState } from 'react';
import { IndianRupee, Plus, Receipt, TrendingUp } from 'lucide-react';
import { useData } from '../data';
import { Empty, Panel, Pager, Stat } from '../ui';
import SaleModal from '../SaleModal';
import { inr } from '../lib';

export default function Sales() {
  const { sales, summary } = useData();
  const [adding, setAdding] = useState(false);
  const [page, setPage] = useState(1);
  const sorted = [...sales].sort((a, b) => b.id - a.id);
  const pages = Math.max(1, Math.ceil(sorted.length / 10));
  const cur = Math.min(page, pages);

  return (
    <>
      <div className="stats three">
        <Stat label="Revenue" value={inr(summary?.totalRevenue)} icon={IndianRupee} sub="All recorded sales" />
        <Stat label="Profit" value={inr(summary?.totalProfit)} icon={TrendingUp} sub="Selling price minus cost" />
        <Stat label="Sales recorded" value={summary?.totalSales ?? 0} icon={Receipt} sub="Each sale reduces stock" />
      </div>
      <Panel title="Sales history" sub="Newest first" action={<button className="btn primary" onClick={() => setAdding(true)}><Plus size={16} />Record sale</button>}>
        {sorted.length === 0 ? <Empty title="No sales yet" text="Record a sale and the stock count updates automatically." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Product</th><th className="r">Qty</th><th className="r">Unit price</th><th className="r">Total</th><th className="r">Profit</th></tr></thead>
              <tbody>
                {sorted.slice((cur - 1) * 10, cur * 10).map((s) => (
                  <tr key={s.id}>
                    <td>{new Date(s.saleDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td><b>{s.product.name}</b><small>{s.product.category}</small></td>
                    <td className="r">{s.quantity}</td><td className="r">{inr(s.unitPrice)}</td>
                    <td className="r">{inr(s.unitPrice * s.quantity)}</td>
                    <td className="r good-text">{inr((s.unitPrice - s.product.costPrice) * s.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={cur} pages={pages} onChange={setPage} />
      </Panel>
      {adding && <SaleModal onClose={() => setAdding(false)} />}
    </>
  );
}
