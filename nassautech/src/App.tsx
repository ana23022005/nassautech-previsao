import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Boxes, ClipboardList, LayoutDashboard, Loader2, Upload } from 'lucide-react';
import { Insight, ProductForecast, SaleRecord, StockRecommendation } from './types';
import { demandService } from './services/demandService';
import { buildInsights } from './utils/forecast';
import Dashboard from './components/Dashboard';
import AnalysisView from './components/AnalysisView';
import StockTable from './components/StockTable';
import SalesImport from './components/SalesImport';
import ArchitectureModal from './components/ArchitectureModal';

const TABS = [
  { id: 'dashboard', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'analysis', label: 'Análise', icon: BarChart3 },
  { id: 'stock', label: 'O que comprar', icon: ClipboardList },
  { id: 'import', label: 'Importar vendas', icon: Upload },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [forecasts, setForecasts] = useState<ProductForecast[]>([]);
  const [recs, setRecs] = useState<StockRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [about, setAbout] = useState(false);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    const [s, f, r] = await Promise.all([demandService.getSales(), demandService.getForecasts(), demandService.getRecommendations()]);
    setError(s.error || f.error || r.error);
    setSales(s.data ?? []);
    setForecasts(f.data ?? []);
    setRecs(r.data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const insights: Insight[] = useMemo(() => buildInsights(forecasts, recs), [forecasts, recs]);
  const products = useMemo(() => forecasts.map((f) => ({ name: f.product, category: f.category })), [forecasts]);

  const importSales = async (records: SaleRecord[]) => {
    const res = await demandService.addSales(records);
    if (res.error) return res.error;
    await refresh(true);
    return null;
  };
  const changeStock = async (product: string, qty: number) => {
    const res = await demandService.updateStock(product, qty);
    if (res.error) return setError(res.error);
    const r = await demandService.getRecommendations();
    if (r.data) setRecs(r.data);
  };
  const loadDemo = async () => { const r = await demandService.loadDemo(); if (r.error) setError(r.error); else await refresh(true); };
  const clearAll = async () => { await demandService.clearAll(); await refresh(true); };

  const empty = !loading && sales.length === 0;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-petrol-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4">
          <div className="flex items-center gap-2">
            <Boxes size={26} className="text-emerald-400" />
            <div>
              <p className="text-lg font-extrabold leading-none">Previsão de Demanda</p>
              <p className="text-xs text-petrol-100">NassauTECH · Cafeteria & Empório (exemplo)</p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-1" aria-label="Seções">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${tab === id ? 'bg-white text-petrol-900' : 'text-petrol-100 hover:bg-white/10'}`}>
                <Icon size={16} /> {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {error && <p role="alert" className="mb-4 rounded-xl bg-coral-50 p-3 text-sm text-coral-700">{error}</p>}
        {loading ? (
          <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> Carregando seus dados…</p>
        ) : empty && tab !== 'import' ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-bold text-petrol-900">Ainda não há vendas registradas</h2>
            <p className="mt-1 text-sm text-slate-500">Envie sua planilha ou carregue os dados de exemplo para ver as previsões.</p>
            <div className="mt-4 flex justify-center gap-3">
              <button onClick={() => setTab('import')} className="rounded-xl bg-petrol-700 px-4 py-2 text-sm font-semibold text-white">Importar vendas</button>
              <button onClick={loadDemo} className="rounded-xl px-4 py-2 text-sm font-semibold ring-1 ring-slate-300">Usar dados de exemplo</button>
            </div>
          </div>
        ) : (
          <>
            {tab === 'dashboard' && <Dashboard sales={sales} forecasts={forecasts} recs={recs} insights={insights} />}
            {tab === 'analysis' && <AnalysisView sales={sales} forecasts={forecasts} insights={insights} />}
            {tab === 'stock' && <StockTable recs={recs} onStockChange={changeStock} />}
            {tab === 'import' && <SalesImport products={products} onImport={importSales} onLoadDemo={loadDemo} onClear={clearAll} />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        NassauTECH · Desafio CORETO (Emprel) ·{' '}
        <button onClick={() => setAbout(true)} className="underline hover:text-petrol-700">Arquitetura & Roadmap</button>
      </footer>
      {about && <ArchitectureModal onClose={() => setAbout(false)} />}
    </div>
  );
}
