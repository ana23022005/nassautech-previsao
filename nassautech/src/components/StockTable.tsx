import { StockRecommendation, StockStatus } from '../types';
import { fmtNum } from '../utils/dates';

const BADGE: Record<StockStatus, { label: string; cls: string }> = {
  urgent: { label: 'Comprar urgente', cls: 'bg-coral-50 text-coral-700 ring-coral-500/30' },
  attention: { label: 'Atenção', cls: 'bg-amber-50 text-amber-700 ring-amber-500/30' },
  healthy: { label: 'Estoque saudável', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-500/30' },
};

export default function StockTable({ recs, onStockChange }: { recs: StockRecommendation[]; onStockChange: (product: string, qty: number) => void }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-lg font-bold text-petrol-900">O que comprar</h2>
      <p className="mb-4 text-sm text-slate-500">Atualize a coluna "Estoque atual" com o que você tem hoje. A compra sugerida cobre os próximos 7 dias mais uma folga de segurança.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500">
            <tr>
              <th className="py-2 pr-3 font-semibold">Produto</th>
              <th className="py-2 pr-3 font-semibold">Estoque atual</th>
              <th className="py-2 pr-3 font-semibold">Vai vender (7 dias)</th>
              <th className="py-2 pr-3 font-semibold">Folga de segurança</th>
              <th className="py-2 pr-3 font-semibold">Comprar</th>
              <th className="py-2 font-semibold">Situação</th>
            </tr>
          </thead>
          <tbody>
            {recs.map((r) => (
              <tr key={r.product} className="border-b border-slate-100 last:border-0">
                <td className="py-3 pr-3"><p className="font-semibold">{r.product}</p><p className="text-xs text-slate-500">{r.category} · entrega em {r.leadTimeDays} dia(s)</p></td>
                <td className="py-3 pr-3">
                  <input type="number" min={0} step={1} defaultValue={r.currentStock} key={`${r.product}-${r.currentStock}`}
                    aria-label={`Estoque atual de ${r.product}`} className="w-24 rounded-lg border border-slate-300 px-2 py-1"
                    onBlur={(e) => {
                      const n = Number(e.target.value);
                      if (e.target.value === '' || !Number.isInteger(n) || n < 0) { e.target.value = String(r.currentStock); return; }
                      if (n !== r.currentStock) onStockChange(r.product, n);
                    }} />
                </td>
                <td className="py-3 pr-3">{fmtNum(r.forecastDemand)}</td>
                <td className="py-3 pr-3">{fmtNum(r.safetyStock)}</td>
                <td className="py-3 pr-3 text-base font-extrabold text-petrol-900">{fmtNum(r.suggestedPurchase)}</td>
                <td className="py-3"><span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${BADGE[r.status].cls}`}>{BADGE[r.status].label}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
