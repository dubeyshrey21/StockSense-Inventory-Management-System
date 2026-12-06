import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useData } from '../data';
import { Empty, Panel, Stat } from '../ui';
import { dailyTrend, inr, salesByProduct } from '../lib';

const COLORS = ['#7c6cff', '#3b9bff', '#34d399', '#fbbf24', '#fb7185', '#a78bfa'];
const tip = { contentStyle: { background: 'var(--solid)', border: '1px solid var(--line)', borderRadius: 10, color: 'var(--text)' } };
const tick = { fill: 'var(--muted)', fontSize: 11 };

export default function Analytics() {
  const { sales, summary, forecast } = useData();
  if (sales.length === 0) return <Panel title="Analytics"><Empty title="No sales to analyse yet" text="Record a few sales and your trends, best sellers and margins appear here." /></Panel>;

  const bp = salesByProduct(sales);
  const units = bp.reduce((s, r) => s + r.units, 0);
  const margin = summary?.totalRevenue ? (summary.totalProfit / summary.totalRevenue) * 100 : 0;
  const top = [...bp].sort((a, b) => b.units - a.units).slice(0, 6);
  const profit = [...bp].sort((a, b) => b.profit - a.profit).slice(0, 6).map((r) => ({ ...r, profit: Math.round(r.profit) }));
  const byCat = Object.entries(bp.reduce((m, r) => ({ ...m, [r.category]: (m[r.category] || 0) + r.revenue }), {})).map(([name, value]) => ({ name, value: Math.round(value) }));
  const ranked = [...forecast].sort((a, b) => b.avgDailySales - a.avgDailySales);
  const fast = ranked.filter((f) => f.avgDailySales > 0).slice(0, 5);
  const slow = [...ranked].reverse().slice(0, 5);
  const maxRate = Math.max(0.01, ...fast.map((f) => f.avgDailySales));

  return (
    <>
      <div className="stats">
        <Stat label="Revenue" value={inr(summary?.totalRevenue)} sub="All recorded sales" />
        <Stat label="Profit" value={inr(summary?.totalProfit)} sub="After product cost" />
        <Stat label="Profit margin" value={margin.toFixed(1) + '%'} bar={margin} sub="Profit as share of revenue" />
        <Stat label="Units sold" value={units} sub={`${summary?.totalSales ?? 0} sales`} />
      </div>

      <Panel title="Sales trend" sub="Revenue and profit per day, last 30 days">
        <div className="chart" style={{ height: 270 }}>
          <ResponsiveContainer>
            <AreaChart data={dailyTrend(sales)} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c6cff" stopOpacity=".55" /><stop offset="100%" stopColor="#7c6cff" stopOpacity="0" /></linearGradient>
                <linearGradient id="gPro" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34d399" stopOpacity=".5" /><stop offset="100%" stopColor="#34d399" stopOpacity="0" /></linearGradient>
              </defs>
              <CartesianGrid stroke="var(--line)" vertical={false} />
              <XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} interval={4} />
              <YAxis tick={tick} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? v / 1000 + 'k' : v)} width={44} />
              <Tooltip {...tip} formatter={(v, n) => [inr(v), n]} />
              <Legend />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#7c6cff" strokeWidth={2} fill="url(#gRev)" />
              <Area type="monotone" dataKey="profit" name="Profit" stroke="#34d399" strokeWidth={2} fill="url(#gPro)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid3">
        <Panel title="Best sellers" sub="Units sold">
          <div className="chart" style={{ height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={top} layout="vertical" margin={{ left: 0, right: 12 }}>
                <XAxis type="number" tick={tick} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={92} tick={tick} axisLine={false} tickLine={false} tickFormatter={(n) => (n.length > 13 ? n.slice(0, 12) + '…' : n)} />
                <Tooltip {...tip} cursor={{ fill: 'var(--glass-strong)' }} formatter={(v) => [v, 'Units']} />
                <Bar dataKey="units" fill="#3b9bff" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Most profitable" sub="Total profit per product">
          <div className="chart" style={{ height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={profit} layout="vertical" margin={{ left: 0, right: 12 }}>
                <XAxis type="number" tick={tick} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? v / 1000 + 'k' : v)} />
                <YAxis type="category" dataKey="name" width={92} tick={tick} axisLine={false} tickLine={false} tickFormatter={(n) => (n.length > 13 ? n.slice(0, 12) + '…' : n)} />
                <Tooltip {...tip} cursor={{ fill: 'var(--glass-strong)' }} formatter={(v) => [inr(v), 'Profit']} />
                <Bar dataKey="profit" fill="#34d399" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Revenue by category">
          <div className="chart" style={{ height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byCat} dataKey="value" nameKey="name" innerRadius={52} outerRadius={84} paddingAngle={3} stroke="none">
                  {byCat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tip} formatter={(v) => inr(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid2">
        <Panel title="Fast movers" sub="Average units sold per day (last 30 days)">
          {fast.length === 0 ? <p className="muted pad">No sales in the last 30 days.</p> : (
            <ul className="rank">{fast.map((f) => (
              <li key={f.productId}><span>{f.productName}</span><div className="bar"><i style={{ width: (f.avgDailySales / maxRate) * 100 + '%' }} /></div><b>{f.avgDailySales}/day</b></li>
            ))}</ul>
          )}
        </Panel>
        <Panel title="Slow movers" sub="Consider discounts or bundles">
          <ul className="rank">{slow.map((f) => (
            <li key={f.productId}><span>{f.productName}</span><em>{f.currentStock} in stock</em><b>{f.avgDailySales > 0 ? `${f.avgDailySales}/day` : 'No sales'}</b></li>
          ))}</ul>
        </Panel>
      </div>
    </>
  );
}
