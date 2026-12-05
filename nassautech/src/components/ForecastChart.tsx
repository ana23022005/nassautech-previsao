import { CartesianGrid, Legend, Line, LineChart, ReferenceArea, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartPoint } from '../types';
import { fmtShort, weekdayOf, WEEKDAYS } from '../utils/dates';

interface Props {
  data: ChartPoint[];
  peak: { date: string; value: number } | null;
  height?: number;
}

export default function ForecastChart({ data, peak, height = 320 }: Props) {
  const firstFuture = data.find((d) => d.real === undefined)?.date;
  const end = data[data.length - 1]?.date;
  return (
    <div style={{ width: '100%', height }} role="img" aria-label="Gráfico de vendas reais e previsão de demanda">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 12, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tickFormatter={fmtShort} minTickGap={24} tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip labelFormatter={(l) => `${WEEKDAYS[weekdayOf(String(l))]}, ${fmtShort(String(l))}`} />
          <Legend />
          {firstFuture && <ReferenceArea x1={firstFuture} x2={end} fill="#d5e8eb" fillOpacity={0.35} />}
          <Line name="Vendas reais" dataKey="real" stroke="#0f4c5c" strokeWidth={2.5} dot={false} />
          <Line name="Previsão" dataKey="forecast" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="6 4" dot={false} />
          {peak && (
            <ReferenceDot x={peak.date} y={peak.value} r={6} fill="#f2545b" stroke="#fff"
              label={{ value: 'Pico', position: 'top', fontSize: 12, fill: '#c23a41' }} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
