import { ChartPoint, Insight, ProductForecast, SaleRecord, StockLevel, StockRecommendation } from '../types';
import { addDays, weekdayOf, WEEKDAYS } from './dates';

/**
 * MOTOR DE PREVISÃO (roda no navegador)
 * 1) Fator de sazonalidade por dia da semana: média do dia / média geral (últimas 8 semanas).
 * 2) Nível base: média móvel ponderada dos últimos 14 dias, já "descontada" da sazonalidade
 *    (dias recentes pesam mais).
 * 3) Previsão do dia D = nível base × fator do dia da semana de D.
 * Dias sem registro contam como venda zero.
 */
const LOOKBACK = 56;
const WMA_DAYS = 14;

export const lastDateOf = (sales: SaleRecord[]) => sales.reduce((m, s) => (s.date > m ? s.date : m), '');

function dailySeries(sales: SaleRecord[], product: string, last: string, days: number) {
  const map = new Map<string, number>();
  sales.forEach((s) => s.product === product && map.set(s.date, (map.get(s.date) || 0) + s.quantity));
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(last, i - days + 1);
    return { date, qty: map.get(date) || 0 };
  });
}

function weekdayFactors(s: { date: string; qty: number }[]) {
  const sum = Array(7).fill(0);
  const cnt = Array(7).fill(0);
  s.forEach((p) => {
    const w = weekdayOf(p.date);
    sum[w] += p.qty;
    cnt[w]++;
  });
  const mean = s.reduce((a, p) => a + p.qty, 0) / (s.length || 1);
  return sum.map((v, i) => (!cnt[i] || !mean ? 1 : Math.min(2.2, Math.max(0.4, v / cnt[i] / mean))));
}

export function forecastProduct(sales: SaleRecord[], product: string, category: string, last: string, horizon = 30): ProductForecast {
  const s = dailySeries(sales, product, last, LOOKBACK);
  const f = weekdayFactors(s);
  let num = 0;
  let den = 0;
  s.slice(-WMA_DAYS).forEach((p, i) => {
    num += (i + 1) * (p.qty / f[weekdayOf(p.date)]);
    den += i + 1;
  });
  const base = den ? num / den : 0;
  const daily = Array.from({ length: horizon }, (_, i) => {
    const date = addDays(last, i + 1);
    return { date, value: Math.round(base * f[weekdayOf(date)]) };
  });
  const sum = (a: { qty: number }[]) => a.reduce((t, p) => t + p.qty, 0);
  const prev7 = sum(s.slice(-14, -7));
  const trendPct = prev7 ? Math.round(((sum(s.slice(-7)) - prev7) / prev7) * 100) : 0;
  const last28 = s.slice(-28).map((p) => p.qty);
  const avgDaily = last28.reduce((a, b) => a + b, 0) / 28;
  const stdDev = Math.sqrt(last28.reduce((a, b) => a + (b - avgDaily) ** 2, 0) / 28);
  return {
    product, category, daily, weekdayFactors: f, trendPct, avgDaily, stdDev,
    total7: daily.slice(0, 7).reduce((a, d) => a + d.value, 0),
    total30: daily.reduce((a, d) => a + d.value, 0),
  };
}

export function forecastAll(sales: SaleRecord[]): ProductForecast[] {
  if (!sales.length) return [];
  const last = lastDateOf(sales);
  const cats = new Map<string, string>();
  sales.forEach((s) => cats.set(s.product, s.category));
  return [...cats].map(([p, c]) => forecastProduct(sales, p, c, last));
}

/** Estoque de segurança = 1,65 × variação diária × √prazo de entrega (≈ 95% de proteção contra falta). */
export function recommend(forecasts: ProductForecast[], stock: StockLevel[]): StockRecommendation[] {
  const order = { urgent: 0, attention: 1, healthy: 2 };
  return forecasts
    .map((f) => {
      const lvl = stock.find((s) => s.product === f.product) ?? { product: f.product, stock: 0, leadTimeDays: 2 };
      const safetyStock = Math.ceil(1.65 * f.stdDev * Math.sqrt(Math.max(lvl.leadTimeDays, 1)));
      const suggestedPurchase = Math.max(0, Math.ceil(f.total7 + safetyStock - lvl.stock));
      const daysOfCover = f.total7 > 0 ? lvl.stock / (f.total7 / 7) : 99;
      const status = daysOfCover <= lvl.leadTimeDays ? 'urgent' : suggestedPurchase > 0 ? 'attention' : 'healthy';
      return {
        product: f.product, category: f.category, currentStock: lvl.stock, leadTimeDays: lvl.leadTimeDays,
        forecastDemand: f.total7, safetyStock, suggestedPurchase, daysOfCover, status,
      } as StockRecommendation;
    })
    .sort((a, b) => order[a.status] - order[b.status] || b.suggestedPurchase - a.suggestedPurchase);
}

export const matchesFilter = (f: string, product: string, category: string) =>
  f === 'all' || (f.startsWith('cat:') && f.slice(4) === category) || (f.startsWith('prod:') && f.slice(5) === product);

export function buildInsights(forecasts: ProductForecast[], recs: StockRecommendation[]): Insight[] {
  const out: (Insight & { score: number })[] = [];
  forecasts.forEach((f) => {
    const top = f.weekdayFactors
      .map((v, d) => ({ v, d }))
      .sort((a, b) => b.v - a.v)
      .slice(0, 2)
      .filter((x) => x.v >= 1.15)
      .sort((a, b) => a.d - b.d);
    if (top.length) {
      const pct = Math.round((top.reduce((a, x) => a + x.v, 0) / top.length - 1) * 100);
      const days = top.map((x) => `${[0, 6].includes(x.d) ? 'aos' : 'às'} ${WEEKDAYS[x.d]}s`).join(' e ');
      out.push({ type: 'pattern', product: f.product, category: f.category, score: pct, text: `Suas vendas de ${f.product} sobem ${pct}% ${days}.` });
    }
    if (Math.abs(f.trendPct) >= 10) {
      out.push({ type: 'trend', product: f.product, category: f.category, score: Math.abs(f.trendPct) / 2, text: `A venda de ${f.product} ${f.trendPct > 0 ? 'subiu' : 'caiu'} ${Math.abs(f.trendPct)}% na última semana.` });
    }
  });
  recs.filter((r) => r.status === 'urgent').forEach((r) =>
    out.push({ type: 'stock', product: r.product, category: r.category, score: 999, text: `${r.product} deve acabar em cerca de ${Math.max(0, Math.floor(r.daysOfCover))} dia(s). Compre ${r.suggestedPurchase} unidades.` }),
  );
  return out.sort((a, b) => b.score - a.score).map(({ score: _s, ...i }) => i);
}

export function chartData(sales: SaleRecord[], forecasts: ProductForecast[], filter: string, days: number, future: number) {
  const last = lastDateOf(sales);
  const map = new Map<string, number>();
  sales.forEach((s) => matchesFilter(filter, s.product, s.category) && map.set(s.date, (map.get(s.date) || 0) + s.quantity));
  const data: ChartPoint[] = Array.from({ length: days }, (_, i) => {
    const date = addDays(last, i - days + 1);
    return { date, real: map.get(date) || 0 };
  });
  data[data.length - 1].forecast = data[data.length - 1].real;
  const fs = forecasts.filter((f) => matchesFilter(filter, f.product, f.category));
  let peak: { date: string; value: number } | null = null;
  for (let i = 0; i < future; i++) {
    const value = fs.reduce((a, f) => a + (f.daily[i]?.value || 0), 0);
    const date = addDays(last, i + 1);
    data.push({ date, forecast: value });
    if (!peak || value > peak.value) peak = { date, value };
  }
  return { data, peak };
}

export const buildInsightsFilter = (insights: Insight[], filter: string) =>
  insights.filter((i) => matchesFilter(filter, i.product, i.category));
