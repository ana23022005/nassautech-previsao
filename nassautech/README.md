# NassauTECH – Previsão de Demanda

MVP de **Previsão de Demanda e Planejamento de Estoque para Pequenos Negócios**, desenvolvido pela equipe **NassauTECH** para o desafio da plataforma **CORETO (Emprel)**. Transforma o histórico simples de vendas em previsões claras e em sugestões práticas de compra, em linguagem simples.

## Problema que o sistema pretende solucionar
Donos de padarias, mercadinhos, cafeterias, lojas de roupas e papelarias decidem compras "no olhômetro". O resultado é **ruptura de estoque** (venda perdida) ou **excesso** (dinheiro parado e produtos vencendo). Ferramentas de BI existentes são complexas demais para esse público.

## Objetivos do projeto
- Prever a demanda dos próximos 7 a 30 dias a partir de um histórico de vendas simples.
- Sugerir quanto comprar de cada produto, com estoque de segurança.
- Mostrar padrões (ex.: dias de pico) de forma visual e sem "economês".
- Entregar um front-end já preparado para receber um back-end real.

## Principais funcionalidades implementadas
- **Visão geral:** KPIs (vendas previstas em 7/30 dias, produtos em risco, pico de demanda, compra total sugerida) e gráfico de vendas reais × previsão (linha pontilhada no futuro, pico destacado).
- **Importação e cadastro:** upload de `.csv` (com modelo para download) e lançamento manual diário.
- **Validações:** bloqueia datas inválidas ou futuras, quantidades zero, negativas ou não inteiras, campos vazios, arquivo que não é `.csv`, cabeçalho errado, arquivo vazio ou grande demais. Mensagens amigáveis, com o número da linha no CSV.
- **Análise de demanda e sazonalidade:** filtro por produto/categoria, período de 7, 15 ou 30 dias, gráfico por dia da semana e frases como *"Suas vendas de Café Especial sobem 45% às sextas e aos sábados"*.
- **Motor de previsão (no navegador):** média móvel ponderada (14 dias) + fator de sazonalidade por dia da semana (8 semanas).
- **Recomendação de estoque:** estoque atual editável, demanda prevista, estoque de segurança, quantidade sugerida e status (`Comprar urgente`, `Atenção`, `Estoque saudável`).
- **Dataset de demonstração:** "Cafeteria & Empório", 90 dias, com fins de semana fortes e feriados.
- **Arquitetura & Roadmap:** botão discreto no rodapé.

## Funcionalidades pendentes (Roadmap e limitações atuais)
- Sem variáveis externas (clima, promoções, eventos) e sem integração direta com ERP/PDV.
- Dados só no `localStorage` (sem login nem sincronização).
- Dias sem registro contam como venda zero.
- Próximos passos: back-end Python/FastAPI, modelo Prophet, integração com PDV, alertas por WhatsApp/e-mail, controle de validade.

## Tecnologias, frameworks e bibliotecas
React 18 · Vite · TypeScript · Tailwind CSS · Lucide React · Recharts · PapaParse.

## Descrição da arquitetura
```
src/
├── types/        Interfaces (SaleRecord, ProductForecast, StockRecommendation, ApiResponse<T>)
├── services/     apiClient.ts (fetch + VITE_API_URL) e demandService.ts (localStorage ou REST)
├── utils/        forecast.ts (previsão e estoque), validators.ts, csv.ts, dates.ts
├── data/         seed.ts (dataset realista de demonstração)
└── components/   Dashboard, SalesImport, ForecastChart, StockTable, InsightsCard, AnalysisView
```
As telas **nunca** acessam o `localStorage`: falam só com `demandService`, cujos métodos são assíncronos (com atraso simulado) e devolvem `ApiResponse<T>`. Com `VITE_USE_MOCK_API=false`, cada método chama a API REST (`GET /sales`, `POST /sales/batch`, `GET /stock`, `PUT /stock/:product`, `GET /forecasts`, `GET /recommendations`, `DELETE /sales`) sem mudar nenhum componente. Quando o cálculo migrar para o servidor, `forecast.ts` pode ser removido do front.

## Pré-requisitos
Node.js 18+ e npm 9+ (ou pnpm/yarn).

## Instalação, configuração e execução
```bash
npm install
cp .env.example .env     # no Windows: copy .env.example .env
npm run dev              # abre em http://localhost:5173
npm run build            # build de produção em /dist
npm run preview          # testa o build localmente
```

## Variáveis de ambiente
| Variável | Descrição | Padrão |
|---|---|---|
| `VITE_API_URL` | URL base da API REST | `http://localhost:8000/api` |
| `VITE_USE_MOCK_API` | `true` usa localStorage; `false` usa a API | `true` |

## Equipe
| Nome | Matrícula | Contribuição |
|---|---|---|
| [Ana Vitória Cavalcanti Marinho] | [01645658] | [Construção do aplicativo (front-end, camada de serviços, motor de previsão, validações e interface) e deploy] |
| [Andrellyne Luiza de Morais] | [01574469] | [Construção do vídeo de apresentação (roteiro, gravação e edição)] |
| [Danilo Mateus Silva do Nascimento] | [01615380] | [Construção do vídeo de apresentação (roteiro, gravação e edição)] |
| [Maria Luiza da Silva Pontes] | [01589647] | [Construção do vídeo de apresentação (roteiro, gravação e edição)]
| [Matheus Henrique Chaves de Menezes] | [01635880] | [Construção do aplicativo (front-end, camada de serviços, motor de previsão, validações e interface) e deploy]

## Link do sistema publicado (Deploy)
[https://nassautech-previsao.vercel.app]
