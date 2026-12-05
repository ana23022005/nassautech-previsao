import { AlertTriangle, CalendarDays, ShoppingCart, TrendingUp } from 'lucide-react';
import { Insight, ProductForecast, SaleRecord, StockRecommendation } from '../types';
import { chartData } from '../utils/forecast';
import { fmtNum, fmtShort, WEEKDAYS, weekdayOf } from '../utils/dates';
import ForecastChart from './ForecastChart';
import InsightsCard from './InsightsCard';

function Kpi({ icon: Icon, label, value, hint, tone }: { icon: typeof TrendingUp; label: string; value: string; hint: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className={`mb-3 inline-flex rounded-xl p-2 ${tone}`}><Icon size={20} /></div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-extrabold text-petrol-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </div>
  );
}

interface Props { sales: SaleRecord[]; forecasts: ProductForecast[]; recs: StockRecommendation[]; insights: Insight[] }

export default function Dashboard({ sales, forecasts, recs, insights }: Props) {
  const v7 = forecasts.reduce((a, f) => a + f.total7, 0);
  const v30 = forecasts.reduce((a, f) => a + f.total30, 0);
  const risk = recs.filter((r) => r.status !== 'healthy');
  const urgent = recs.filter((r) => r.status === 'urgent').length;
  const purchase = recs.reduce((a, r) => a + r.suggestedPurchase, 0);
  const { data, peak } = chartData(sales, forecasts, 'all', 30, 30);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={TrendingUp} tone="bg-petrol-50 text-petrol-600" label="Vendas previstas"
          value={`${fmtNum(v7)} un. em 7 dias`} hint={`${fmtNum(v30)} unidades nos próximos 30 dias`} />
        <Kpi icon={AlertTriangle} tone="bg-coral-50 text-coral-700" label="Produtos em risco de falta"
          value={`${risk.length} de ${recs.length}`} hint={urgent ? `${urgent} precisam de compra urgente` : 'Nenhum urgente agora'} />
        <Kpi icon={CalendarDays} tone="bg-amber-50 text-amber-700" label="Pico de demanda esperado"
          value={peak ? `${WEEKDAYS[weekdayOf(peak.date)]}, ${fmtShort(peak.date)}` : '—'} hint={peak ? `Cerca de ${fmtNum(peak.value)} unidades no dia` : ''} />
        <Kpi icon={ShoppingCart} tone="bg-emerald-50 text-emerald-700" label="Sugestão de compra total"
          value={`${fmtNum(purchase)} unidades`} hint="Para cobrir os próximos 7 dias com folga" />
      </div>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-bold text-petrol-900">Vendas reais e previsão</h2>
        <p className="mb-2 text-sm text-slate-500">Últimos 30 dias (linha cheia) e próximos 30 dias (linha pontilhada). O ponto vermelho marca o dia de maior movimento.</p>
        <ForecastChart data={data} peak={peak} />
      </section>
      <InsightsCard insights={insights} limit={4} />
    </div>
  );
}
