import { SaleRecord, StockLevel } from '../types';
import { addDays, todayISO } from '../utils/dates';
import { weekdayOf } from '../utils/dates';

/** Dataset de demonstração: "Cafeteria & Empório" – 90 dias, fins de semana mais fortes e feriados. */
const HOLIDAYS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];

// [produto, categoria, venda média/dia, fatores dom..sáb, crescimento/dia, estoque inicial, prazo (dias)]
const CATALOG: [string, string, number, number[], number, number, number][] = [
  ['Café Especial', 'Bebidas', 38, [1.0, 0.85, 0.85, 0.9, 1.0, 1.45, 1.55], 0.002, 90, 2],
  ['Pão de Queijo', 'Salgados', 55, [1.3, 0.9, 0.9, 0.9, 1.0, 1.2, 1.4], 0.001, 260, 1],
  ['Bolo de Cenoura (fatia)', 'Doces', 14, [1.4, 0.8, 0.8, 0.9, 1.0, 1.2, 1.5], 0, 160, 2],
  ['Croissant', 'Padaria', 22, [1.1, 1.0, 1.0, 1.0, 1.0, 1.2, 1.3], 0.003, 70, 1],
  ['Suco Natural', 'Bebidas', 18, [1.2, 0.9, 0.9, 1.0, 1.0, 1.2, 1.3], 0.004, 40, 2],
  ['Grãos de Café 250g', 'Empório', 8, [1.0, 0.9, 1.0, 1.0, 1.0, 1.3, 1.5], 0, 120, 5],
  ['Água Mineral', 'Bebidas', 30, [1.1, 0.9, 0.9, 1.0, 1.0, 1.1, 1.3], 0, 400, 3],
];

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDemoSales(): SaleRecord[] {
  const rand = rng(42);
  const yesterday = addDays(todayISO(), -1);
  const out: SaleRecord[] = [];
  for (let i = 89; i >= 0; i--) {
    const date = addDays(yesterday, -i);
    const holiday = HOLIDAYS.includes(date.slice(5)) ? 1.3 : 1;
    CATALOG.forEach(([product, category, base, wd, growth]) => {
      const qty = Math.round(base * wd[weekdayOf(date)] * (1 + growth * (89 - i)) * holiday * (0.85 + rand() * 0.3));
      out.push({ id: `demo-${date}-${product}`, date, product, category, quantity: Math.max(1, qty) });
    });
  }
  return out;
}

export const demoStock = (): StockLevel[] =>
  CATALOG.map(([product, , , , , stock, leadTimeDays]) => ({ product, stock, leadTimeDays }));
