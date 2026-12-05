import { X } from 'lucide-react';

const LIMITS = [
  'Não considera clima, feriados futuros, promoções ou eventos locais.',
  'Sem integração direta com ERP/PDV: os dados entram por CSV ou lançamento manual.',
  'Dados ficam só neste navegador (localStorage); não há login nem sincronização entre aparelhos.',
  'Previsão por média móvel ponderada + sazonalidade semanal: não captura tendências de longo prazo.',
  'Dias sem registro de venda são tratados como venda zero.',
];
const NEXT = [
  'Back-end Python/FastAPI com banco de dados e autenticação (o front já usa a camada de serviços).',
  'Modelo de Machine Learning (Prophet) com feriados e variáveis externas.',
  'Integração com PDV/ERP e alertas por WhatsApp/e-mail.',
  'Previsão por intervalo de confiança e controle de validade de produtos.',
];

export default function ArchitectureModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-labelledby="arch-t" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <h2 id="arch-t" className="text-xl font-extrabold text-petrol-900">Arquitetura e Roadmap</h2>
          <button onClick={onClose} aria-label="Fechar" className="rounded-lg p-1 hover:bg-slate-100"><X size={20} /></button>
        </div>
        <p className="mt-3 text-sm text-slate-600">Telas (React) → <b>demandService</b> → <b>localStorage</b> hoje, ou <b>apiClient</b> → API REST amanhã. Basta trocar <code>VITE_USE_MOCK_API</code> para <code>false</code> e informar <code>VITE_API_URL</code>.</p>
        <h3 className="mt-5 font-bold text-coral-700">Limitações atuais</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{LIMITS.map((l) => <li key={l}>{l}</li>)}</ul>
        <h3 className="mt-5 font-bold text-emerald-700">Próximos passos</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{NEXT.map((l) => <li key={l}>{l}</li>)}</ul>
      </div>
    </div>
  );
}
