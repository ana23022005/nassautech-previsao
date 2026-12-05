import { AlertTriangle, CalendarDays, TrendingUp } from 'lucide-react';
import { Insight } from '../types';

const ICONS = { pattern: CalendarDays, trend: TrendingUp, stock: AlertTriangle };
const TONES = { pattern: 'text-petrol-600 bg-petrol-50', trend: 'text-emerald-700 bg-emerald-50', stock: 'text-coral-700 bg-coral-50' };

export default function InsightsCard({ insights, limit = 5 }: { insights: Insight[]; limit?: number }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="mb-3 text-lg font-bold text-petrol-900">O que seus números dizem</h2>
      {insights.length === 0 ? (
        <p className="text-sm text-slate-500">Ainda não há padrões claros. Registre mais dias de venda para ver dicas aqui.</p>
      ) : (
        <ul className="space-y-2">
          {insights.slice(0, limit).map((i, k) => {
            const Icon = ICONS[i.type];
            return (
              <li key={k} className="flex items-start gap-3 text-sm">
                <span className={`mt-0.5 rounded-lg p-1.5 ${TONES[i.type]}`}><Icon size={16} /></span>
                <span>{i.text}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
