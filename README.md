# Meu Sistema — Clientes, Contratos e Financeiro

Aplicação web para controlar clientes, contratos de mensalidade, demandas avulsas,
prazos legais/tarefas e o financeiro (cobrança) de um escritório de serviços.

Este projeto nasceu como uma implementação real do "sistema" que antes vivia como
páginas e bases de dados no Notion — agora é um app Next.js com banco de dados
próprio, formulários e os mesmos painéis de cobrança (A/B/C/D).

## Stack

- **Next.js 16** (App Router, Server Actions) + **TypeScript**
- **Tailwind CSS 4** para estilo
- **Prisma 7** + **SQLite** (`better-sqlite3` via driver adapter) para persistência
- **Zod** para validação de formulários

## Como rodar localmente

```bash
npm install
npx prisma migrate dev   # cria/atualiza o banco SQLite local (dev.db)
npm run dev               # http://localhost:3000
```

Para produção:

```bash
npm run build
npm run start
```

O banco (`dev.db`) é um arquivo SQLite local, ideal para uso em um único servidor/VM.
Para múltiplas instâncias, troque o `datasource` no `prisma/schema.prisma` para
Postgres/MySQL e ajuste `DATABASE_URL` em `.env`.

## Módulos (bases)

- **Clientes** — cadastro central (nome, documento, contato, `Cora Customer ID`).
  Clientes não podem ser excluídos (só desativados) porque são referenciados por
  contratos, demandas e lançamentos financeiros — isso preserva o histórico.
- **Contratos (Mensalidades)** — recorrência mensal por cliente: descrição, valor,
  dia de vencimento, vigência e status (Ativo/Inativo).
- **Demandas (avulsos)** — serviços pontuais por cliente, com status
  (Aberta/Em andamento/Concluída/Cancelada).
- **Prazos & Tarefas** — prazos legais (FGTS, DCTFWeb, eSocial, 13º, DIRF, RAIS...)
  e tarefas internas, com cliente opcional e responsável.
- **Financeiro (Lançamentos)** — cada cobrança individual, ligada a um cliente e,
  opcionalmente, a um contrato ou demanda de origem.

## Rotina sugerida

1. Cadastre/atualize o **Cliente**.
2. Se for cliente fixo, crie/ative um **Contrato (Mensalidade)**.
3. No início do mês, clique em **"Gerar mensalidades do mês"** na tela Financeiro —
   isso cria automaticamente um lançamento por contrato ativo que ainda não tem
   lançamento no mês corrente, usando o dia de vencimento do contrato.
4. Para serviços avulsos, crie uma **Demanda** e o lançamento correspondente no
   Financeiro (vinculando-o à demanda).
5. Use as views do Financeiro (A/B/C/D) para cobrar por e-mail/WhatsApp.

## Painéis do Financeiro

A tela `/financeiro` tem 5 views (abas):

1. **Cobrança — Hoje (A/B/C/D)**: lançamentos em aberto que devem ser cobrados
   *hoje*, conforme a regra:
   - **A**: 5 dias antes do vencimento
   - **B**: no dia do vencimento
   - **C**: 2 dias após o vencimento
   - **D**: 30 dias após (aviso de protesto aos 45 dias)
2. **A vencer (7 dias)**: organização preventiva — tudo que vence nos próximos 7 dias.
3. **Vencidos**: o que já está em atraso, com "Dias em atraso" e "Protesto em"
   (vencimento + 45 dias).
4. **Protesto (controle)**: vencidos com 30+ dias de atraso, ordenados pela data
   limite de protesto.
5. **Todos**: histórico completo (últimos 200 lançamentos).

Cada linha tem um botão **"Copiar mensagem"** que monta o texto sugerido de
cobrança (e-mail/WhatsApp) de acordo com a etapa A/B/C/D do dia, incluindo link
de pagamento e Pix copia-e-cola quando preenchidos.

## Integração com o Cora (pronta para plugar)

Os campos necessários já existem no banco:

- **Clientes**: `Cora Customer ID`
- **Financeiro**: `Cora Charge ID`, `Status Cora`, `Link boleto/Pix`,
  `Pix copia e cola`, `Linha digitável`

Quando as credenciais do Cora (Client ID/Secret, URLs e/ou token) estiverem
disponíveis, o próximo passo é integrar via API (ou um worker/cron) para:

1. criar/atualizar o cliente no Cora e gravar o `Cora Customer ID`;
2. gerar a cobrança (Pix/Boleto) e gravar link/linha/Pix no lançamento;
3. (via webhook) dar baixa automática no lançamento quando o pagamento cair —
   hoje a baixa é manual, pelo botão **"Marcar pago"** na tela Financeiro.
