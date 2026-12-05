import { ApiResponse, ProductForecast, SaleRecord, StockLevel, StockRecommendation } from '../types';
import { demoStock, generateDemoSales } from '../data/seed';
import { forecastAll, recommend } from '../utils/forecast';
import { api } from './apiClient';

/**
 * CAMADA DE SERVIÇOS — o front-end só fala com este arquivo.
 * Modo MOCK (padrão, VITE_USE_MOCK_API=true): persiste no localStorage e calcula a previsão no navegador.
 * Modo API (VITE_USE_MOCK_API=false): cada método vira uma chamada REST (veja o `api.*` em cada um).
 * Todos os métodos são assíncronos e devolvem ApiResponse<T>, então a troca não exige mudar nenhuma tela.
 */
const USE_MOCK = (import.meta.env.VITE_USE_MOCK_API ?? 'true') !== 'false';
const KEY_SALES = 'nassautech.sales.v1';
const KEY_STOCK = 'nassautech.stock.v1';

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const ok = <T>(data: T): ApiResponse<T> => ({ data, error: null, status: 200 });
const fail = <T>(error: string, status = 500): ApiResponse<T> => ({ data: null, error, status });
const read = <T>(key: string): T | null => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

/** Na primeira visita, carrega o dataset de demonstração. */
function loadLocal() {
  let sales = read<SaleRecord[]>(KEY_SALES);
  if (!sales) {
    sales = generateDemoSales();
    write(KEY_SALES, sales);
    write(KEY_STOCK, demoStock());
  }
  return { sales, stock: read<StockLevel[]>(KEY_STOCK) ?? [] };
}

const SAVE_ERROR = 'Não foi possível salvar os dados neste navegador (armazenamento cheio ou bloqueado).';

export const demandService = {
  async getSales(): Promise<ApiResponse<SaleRecord[]>> {
    if (!USE_MOCK) return api.get<SaleRecord[]>('/sales'); // GET /sales
    await wait();
    return ok(loadLocal().sales);
  },

  async addSales(records: SaleRecord[]): Promise<ApiResponse<number>> {
    if (!USE_MOCK) return api.post<number>('/sales/batch', records); // POST /sales/batch
    await wait();
    try {
      const { sales } = loadLocal();
      const map = new Map(sales.map((s) => [`${s.date}|${s.product}`, s])); // mesma data+produto: substitui
      records.forEach((r) => map.set(`${r.date}|${r.product}`, r));
      write(KEY_SALES, [...map.values()].sort((a, b) => a.date.localeCompare(b.date)));
      return ok(records.length);
    } catch {
      return fail(SAVE_ERROR);
    }
  },

  async getStock(): Promise<ApiResponse<StockLevel[]>> {
    if (!USE_MOCK) return api.get<StockLevel[]>('/stock'); // GET /stock
    await wait(100);
    return ok(loadLocal().stock);
  },

  async updateStock(product: string, stock: number): Promise<ApiResponse<StockLevel>> {
    if (!USE_MOCK) return api.put<StockLevel>(`/stock/${encodeURIComponent(product)}`, { stock }); // PUT /stock/:product
    await wait(100);
    try {
      const list = loadLocal().stock;
      const item = list.find((s) => s.product === product);
      const next = item ? { ...item, stock } : { product, stock, leadTimeDays: 2 };
      write(KEY_STOCK, item ? list.map((s) => (s.product === product ? next : s)) : [...list, next]);
      return ok(next);
    } catch {
      return fail(SAVE_ERROR);
    }
  },

  async getForecasts(): Promise<ApiResponse<ProductForecast[]>> {
    if (!USE_MOCK) return api.get<ProductForecast[]>('/forecasts'); // GET /forecasts (modelo no servidor)
    await wait();
    return ok(forecastAll(loadLocal().sales));
  },

  async getRecommendations(): Promise<ApiResponse<StockRecommendation[]>> {
    if (!USE_MOCK) return api.get<StockRecommendation[]>('/recommendations'); // GET /recommendations
    await wait();
    const { sales, stock } = loadLocal();
    return ok(recommend(forecastAll(sales), stock));
  },

  async loadDemo(): Promise<ApiResponse<boolean>> {
    if (!USE_MOCK) return fail('Dados de demonstração só existem no modo local.', 400);
    try {
      write(KEY_SALES, generateDemoSales());
      write(KEY_STOCK, demoStock());
      return ok(true);
    } catch {
      return fail(SAVE_ERROR);
    }
  },

  async clearAll(): Promise<ApiResponse<boolean>> {
    if (!USE_MOCK) return api.del<boolean>('/sales'); // DELETE /sales
    write(KEY_SALES, []);
    write(KEY_STOCK, []);
    return ok(true);
  },
};
