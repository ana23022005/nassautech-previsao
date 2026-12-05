import { SaleRecord } from '../types';
import { isValidISO, todayISO } from './dates';

export interface SaleInput {
  date: string;
  product: string;
  category?: string;
  quantity: string | number;
}

export const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Aceita AAAA-MM-DD ou DD/MM/AAAA e devolve AAAA-MM-DD (ou o texto original se não reconhecer). */
export function normalizeDate(raw: string): string {
  const s = raw.trim();
  const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return br ? `${br[3]}-${br[2].padStart(2, '0')}-${br[1].padStart(2, '0')}` : s;
}

/** Valida uma venda. Retorna mensagens amigáveis; `record` só existe se não houver erros. */
export function validateSale(input: SaleInput): { errors: string[]; record?: SaleRecord } {
  const errors: string[] = [];
  const date = normalizeDate(String(input.date ?? ''));
  const product = String(input.product ?? '').trim();
  const qtyText = String(input.quantity ?? '').trim().replace(',', '.');
  const quantity = Number(qtyText);

  if (!date) errors.push('Informe a data da venda.');
  else if (!isValidISO(date)) errors.push(`A data "${input.date}" não é válida. Use o formato DD/MM/AAAA.`);
  else if (date > todayISO()) errors.push('A data não pode ser no futuro: só registramos vendas que já aconteceram.');

  if (!product) errors.push('Informe o nome do produto.');
  else if (product.length > 60) errors.push('O nome do produto deve ter no máximo 60 caracteres.');

  if (!qtyText) errors.push('Informe a quantidade vendida.');
  else if (!Number.isFinite(quantity)) errors.push(`A quantidade "${input.quantity}" não é um número.`);
  else if (quantity <= 0) errors.push('A quantidade precisa ser maior que zero.');
  else if (!Number.isInteger(quantity)) errors.push('Use quantidades inteiras (sem vírgula).');
  else if (quantity > 100000) errors.push('A quantidade parece alta demais. Confira o valor digitado.');

  if (errors.length) return { errors };
  return {
    errors,
    record: { id: uid(), date, product, category: (input.category ?? '').trim() || 'Geral', quantity },
  };
}
