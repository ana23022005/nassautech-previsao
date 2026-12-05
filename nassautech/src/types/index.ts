/** Uma linha do histórico de vendas (quantidade vendida de um produto em um dia). */
export interface SaleRecord {
  id: string;
  date: string; // YYYY-MM-DD
  product: string;
  category: string;
  quantity: number;
}

/** Estoque atual (editável pelo usuário) e prazo de entrega do fornecedor. */
export interface StockLevel {
  product: string;
  stock: number;
  leadTimeDays: number;
}

export interface ForecastPoint {
  date: string;
  value: number;
}

export interface ProductForecast {
  product: string;
  category: string;
  daily: ForecastPoint[]; // próximos 30 dias
  total7: number;
  total30: number;
  weekdayFactors: number[]; // 0 = domingo ... 6 = sábado (1.0 = dia médio)
  trendPct: number; // última semana vs. semana anterior
  avgDaily: number;
  stdDev: number;
}

export type StockStatus = 'urgent' | 'attention' | 'healthy';

export interface StockRecommendation {
  product: string;
  category: string;
  currentStock: number;
  leadTimeDays: number;
  forecastDemand: number; // próximos 7 dias
  safetyStock: number;
  suggestedPurchase: number;
  daysOfCover: number;
  status: StockStatus;
}

export interface Insight {
  type: 'pattern' | 'trend' | 'stock';
  text: string;
  product: string;
  category: string;
}

export interface ChartPoint {
  date: string;
  real?: number;
  forecast?: number;
}

/** Envelope padrão das respostas (igual para localStorage e para a API REST). */
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}
