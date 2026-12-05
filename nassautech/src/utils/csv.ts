import Papa from 'papaparse';
import { SaleRecord } from '../types';
import { validateSale } from './validators';

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 20000;
const ALIASES: Record<string, string> = {
  data: 'date', date: 'date',
  produto: 'product', product: 'product',
  categoria: 'category', category: 'category',
  quantidade: 'quantity', qtd: 'quantity', quantity: 'quantity',
};
const norm = (h: string) =>
  h.replace(/^\uFEFF/, '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const CSV_TEMPLATE =
  'data,produto,categoria,quantidade\n' +
  '01/12/2026,Café Especial,Bebidas,42\n' +
  '01/12/2026,Pão de Queijo,Salgados,58\n' +
  '02/12/2026,Café Especial,Bebidas,37\n' +
  '02/12/2026,Bolo de Cenoura,Doces,15\n';

export function downloadCsvTemplate() {
  const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'modelo-vendas.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function parseSalesCsv(file: File): Promise<{ records: SaleRecord[]; errors: string[] }> {
  const fail = (msg: string) => Promise.resolve({ records: [] as SaleRecord[], errors: [msg] });
  if (!file.name.toLowerCase().endsWith('.csv')) return fail('Arquivo inválido: envie um arquivo no formato .csv.');
  if (file.size === 0) return fail('O arquivo está vazio.');
  if (file.size > MAX_BYTES) return fail('O arquivo é maior que 2 MB. Divida em partes menores.');

  return new Promise((resolve) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => ALIASES[norm(h)] ?? norm(h),
      complete: (res) => {
        const fields = res.meta.fields ?? [];
        const missing = ['date', 'product', 'quantity'].filter((f) => !fields.includes(f));
        if (missing.length) {
          return resolve({
            records: [],
            errors: ['O cabeçalho não está correto. O arquivo precisa ter as colunas: data, produto, categoria (opcional) e quantidade. Baixe o modelo de exemplo.'],
          });
        }
        if (res.data.length === 0) return resolve({ records: [], errors: ['O arquivo não tem nenhuma linha de venda.'] });
        if (res.data.length > MAX_ROWS) return resolve({ records: [], errors: [`O arquivo tem mais de ${MAX_ROWS} linhas.`] });

        const records: SaleRecord[] = [];
        const errors: string[] = [];
        res.data.forEach((row, i) => {
          const { errors: errs, record } = validateSale({
            date: row.date ?? '', product: row.product ?? '', category: row.category, quantity: row.quantity ?? '',
          });
          if (record) records.push(record);
          else errors.push(`Linha ${i + 2}: ${errs.join(' ')}`);
        });
        const shown = errors.slice(0, 8);
        if (errors.length > 8) shown.push(`… e mais ${errors.length - 8} linha(s) com problema.`);
        resolve({ records, errors: shown });
      },
      error: () => resolve({ records: [], errors: ['Não foi possível ler o arquivo. Verifique se ele é um CSV válido.'] }),
    });
  });
}
