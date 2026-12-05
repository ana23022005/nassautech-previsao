import { useMemo, useState } from 'react';
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Insight, ProductForecast, SaleRecord } from '../types';
import { buildInsightsFilter, chartData, matchesFilter } from '../utils/forecast';
import ForecastChart from './ForecastChart';
import InsightsCard from './InsightsCard';

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function AnalysisView({ sales, forecasts, insights }: { sales: SaleRecord[]; forecasts: ProductForecast[]; insights: Insight[] }) {
  const [filter, setFilter] = useState('all');
  const [period, setPeriod] = useState(15);
  const categories = [...new Set(forecasts.map((f) => f.category))];
  const { data, peak } = useMemo(() => chartData(sales, forecasts, filter, period, period), [sales, forecasts, filter, period]);
  const selected = forecasts.filter((f) => matchesFilter(filter, f.product, f.category));
  const factors = DAYS.map((d, i) => ({ d, v: Math.round((selected.reduce((a, f) => a + f.weekdayFactors[i], 0) / (selected.length || 1)) * 100) }));
  const shown = buildInsightsFilter(insights, filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <label className="text-sm font-semibold" htmlFor="flt">Ver:</label>
        <select id="flt" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="all">Todos os produtos</option>
          <optgroup label="Categorias">{categories.map((c) => <option key={c} value={`cat:${c}`}>{c}</option>)}</optgroup>
          <optgroup label="Produtos">{forecasts.map((f) => <option key={f.product} value={`prod:${f.product}`}>{f.product}</option>)}</optgroup>
        </select>
        <div className="ml-auto inline-flex overflow-hidden rounded-lg ring-1 ring-slate-300" role="group" aria-label="Período">
          {[7, 15, 30].map((p) => (
            <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p}
              className={`px-3 py-2 text-sm font-semibold ${period === p ? 'bg-petrol-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{p} dias</button>
          ))}
        </div>
      </div>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-2 text-lg font-bold text-petrol-900">Últimos {period} dias e próximos {period} dias</h2>
        <ForecastChart data={data} peak={peak} height={300} />
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-bold text-petrol-900">Quais dias da semana vendem mais</h2>
        <p className="mb-2 text-sm text-slate-500">100% é um dia comum. Barras verdes mostram dias bem acima da média.</p>
        <div style={{ height: 220 }}>
          <ResponsiveContainer>
            <BarChart data={factors} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <XAxis dataKey="d" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} unit="%" />
              <Tooltip formatter={(v) => [`${v}% de um dia comum`, 'Vendas']} />
              <ReferenceLine y={100} stroke="#94a3b8" strokeDasharray="4 4" />
              <Bar dataKey="v" radius={[6, 6, 0, 0]}>{factors.map((f) => <Cell key={f.d} fill={f.v >= 115 ? '#10a37f' : '#8bb8c2'} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <InsightsCard insights={shown} limit={8} />
    </div>
  );
}
