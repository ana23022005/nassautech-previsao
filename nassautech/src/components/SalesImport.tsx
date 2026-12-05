import { ChangeEvent, FormEvent, useState } from 'react';
import { CheckCircle2, Download, FileUp, Trash2, XCircle, Database } from 'lucide-react';
import { SaleRecord } from '../types';
import { downloadCsvTemplate, parseSalesCsv } from '../utils/csv';
import { todayISO } from '../utils/dates';
import { validateSale } from '../utils/validators';

interface Props {
  products: { name: string; category: string }[];
  onImport: (records: SaleRecord[]) => Promise<string | null>;
  onLoadDemo: () => Promise<void>;
  onClear: () => Promise<void>;
}

const field = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';

export default function SalesImport({ products, onImport, onLoadDemo, onClear }: Props) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string; details?: string[] } | null>(null);
  const [form, setForm] = useState({ date: todayISO(), product: '', category: '', quantity: '' });
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    const { records, errors } = await parseSalesCsv(file);
    if (!records.length) {
      setMsg({ ok: false, text: 'Nenhuma venda foi importada.', details: errors });
    } else {
      const err = await onImport(records);
      setMsg(err ? { ok: false, text: err } : {
        ok: true,
        text: `${records.length} vendas importadas.${errors.length ? ' Algumas linhas foram ignoradas:' : ''}`,
        details: errors,
      });
    }
    setBusy(false);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const { errors, record } = validateSale(form);
    setFormErrors(errors);
    if (!record) return;
    const err = await onImport([record]);
    if (err) return setFormErrors([err]);
    setMsg({ ok: true, text: `Venda de ${record.product} registrada.` });
    setForm((f) => ({ ...f, quantity: '' }));
  }

  function onProduct(value: string) {
    const known = products.find((p) => p.name === value);
    setForm((f) => ({ ...f, product: value, category: known ? known.category : f.category }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-bold text-petrol-900">Enviar planilha de vendas (.csv)</h2>
        <p className="text-sm text-slate-500">Colunas: data, produto, categoria (opcional) e quantidade. Se já existir venda do mesmo produto no mesmo dia, ela é substituída.</p>
        <div className="flex flex-wrap gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-petrol-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-petrol-600">
            <FileUp size={16} /> {busy ? 'Lendo…' : 'Escolher arquivo'}
            <input type="file" accept=".csv,text/csv" className="sr-only" onChange={onFile} disabled={busy} />
          </label>
          <button onClick={downloadCsvTemplate} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-petrol-700 ring-1 ring-petrol-700/30 hover:bg-petrol-50">
            <Download size={16} /> Baixar modelo CSV
          </button>
        </div>
        {msg && (
          <div role="status" className={`rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-coral-50 text-coral-700'}`}>
            <p className="flex items-center gap-2 font-semibold">{msg.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />} {msg.text}</p>
            {msg.details && msg.details.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5">{msg.details.map((d, i) => <li key={i}>{d}</li>)}</ul>}
          </div>
        )}
        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          <button onClick={onLoadDemo} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"><Database size={16} /> Carregar dados de exemplo</button>
          <button onClick={() => window.confirm('Apagar todas as vendas e estoques deste navegador?') && onClear()} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-coral-700 ring-1 ring-coral-500/30 hover:bg-coral-50"><Trash2 size={16} /> Apagar tudo</button>
        </div>
      </section>

      <form onSubmit={submit} noValidate className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-bold text-petrol-900">Lançar venda do dia</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Data<input type="date" max={todayISO()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={field} /></label>
          <label className="text-sm font-semibold">Quantidade vendida<input type="number" min={1} step={1} inputMode="numeric" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className={field} /></label>
          <label className="text-sm font-semibold">Produto<input list="prods" value={form.product} onChange={(e) => onProduct(e.target.value)} className={field} placeholder="Ex.: Café Especial" /></label>
          <label className="text-sm font-semibold">Categoria<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={field} placeholder="Ex.: Bebidas" /></label>
        </div>
        <datalist id="prods">{products.map((p) => <option key={p.name} value={p.name} />)}</datalist>
        {formErrors.length > 0 && <ul role="alert" className="list-disc space-y-1 rounded-xl bg-coral-50 p-3 pl-7 text-sm text-coral-700">{formErrors.map((er, i) => <li key={i}>{er}</li>)}</ul>}
        <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Salvar venda</button>
      </form>
    </div>
  );
}
