import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, Button, EmptyState, LinkButton, PageHeader, Table, Td, Th } from "@/components/ui";
import { CopyMessageButton } from "@/components/copy-message";
import { formatDateBR } from "@/lib/date";
import {
  ESTAGIO_LABEL,
  estaAVencerEm7Dias,
  estaEmControleDeProtesto,
  estaVencido,
  formatMoedaBRL,
  gerarMensagemCobranca,
  getDataProtesto,
  getDiasEmAtraso,
  getEstagioHoje,
} from "@/lib/billing";
import { gerarMensalidadesDoMes, marcarComoPago } from "./actions";

export const dynamic = "force-dynamic";

type View = "hoje" | "avencer" | "vencidos" | "protesto" | "todos";

const TABS: { key: View; label: string }[] = [
  { key: "hoje", label: "Cobrança — Hoje (A/B/C/D)" },
  { key: "avencer", label: "A vencer (7 dias)" },
  { key: "vencidos", label: "Vencidos" },
  { key: "protesto", label: "Protesto (controle)" },
  { key: "todos", label: "Todos" },
];

export default async function FinanceiroPage({ searchParams }: PageProps<"/financeiro">) {
  const params = await searchParams;
  const viewParam = Array.isArray(params.view) ? params.view[0] : params.view;
  const view: View = (TABS.some((t) => t.key === viewParam) ? viewParam : "hoje") as View;
  const geradosParam = Array.isArray(params.gerados) ? params.gerados[0] : params.gerados;

  const lancamentos =
    view === "todos"
      ? await prisma.lancamento.findMany({
          include: { cliente: true },
          orderBy: { dataVencimento: "desc" },
          take: 200,
        })
      : await prisma.lancamento.findMany({
          where: { status: "Pendente" },
          include: { cliente: true },
          orderBy: { dataVencimento: "asc" },
        });

  const filtrados = lancamentos.filter((l) => {
    switch (view) {
      case "hoje":
        return getEstagioHoje(l.dataVencimento, l.status) !== null;
      case "avencer":
        return estaAVencerEm7Dias(l.dataVencimento, l.status);
      case "vencidos":
        return estaVencido(l.dataVencimento, l.status);
      case "protesto":
        return estaEmControleDeProtesto(l.dataVencimento, l.status);
      case "todos":
      default:
        return true;
    }
  });

  if (view === "protesto") {
    filtrados.sort((a, b) => getDataProtesto(a.dataVencimento).getTime() - getDataProtesto(b.dataVencimento).getTime());
  }

  return (
    <div>
      <PageHeader
        title="Financeiro (Lançamentos)"
        description="Cobrança e controle de recebimentos."
        action={
          <div className="flex gap-2">
            <form action={gerarMensalidadesDoMes}>
              <Button type="submit" variant="secondary">
                Gerar mensalidades do mês
              </Button>
            </form>
            <LinkButton href="/financeiro/novo">+ Novo lançamento</LinkButton>
          </div>
        }
      />

      {geradosParam != null && (
        <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          {geradosParam === "0"
            ? "Nenhuma mensalidade nova: todos os contratos ativos já têm lançamento neste mês."
            : `${geradosParam} lançamento(s) de mensalidade gerado(s) para este mês.`}
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-1 border-b border-zinc-200 pb-2 dark:border-zinc-800">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/financeiro?view=${t.key}`}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              view === t.key
                ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {filtrados.length === 0 ? (
        <EmptyState>
          Nenhum lançamento nesta view no momento.
          <LinkButton href="/financeiro/novo" className="mt-2">
            Criar lançamento
          </LinkButton>
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Cliente</Th>
              <Th>Descrição</Th>
              <Th>Valor</Th>
              <Th>Vencimento</Th>
              {view === "vencidos" && <Th>Dias em atraso</Th>}
              {(view === "vencidos" || view === "protesto") && <Th>Protesto em</Th>}
              {view === "hoje" && <Th>Etapa</Th>}
              <Th>Status</Th>
              <Th>Mensagem</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filtrados.map((l) => {
              const estagio = getEstagioHoje(l.dataVencimento, l.status);
              const mensagem = gerarMensagemCobranca(estagio, {
                clienteNome: l.cliente.nome,
                descricao: l.descricao,
                valor: l.valor,
                dataVencimento: l.dataVencimento,
                link: l.linkBoletoPix,
                pix: l.pixCopiaCola,
              });
              const marcarPagoAction = marcarComoPago.bind(null, l.id);

              return (
                <tr key={l.id}>
                  <Td className="font-medium text-zinc-900 dark:text-zinc-50">{l.cliente.nome}</Td>
                  <Td>{l.descricao}</Td>
                  <Td>{formatMoedaBRL(l.valor)}</Td>
                  <Td>{formatDateBR(l.dataVencimento)}</Td>
                  {view === "vencidos" && <Td>{getDiasEmAtraso(l.dataVencimento)} dia(s)</Td>}
                  {(view === "vencidos" || view === "protesto") && (
                    <Td>{formatDateBR(getDataProtesto(l.dataVencimento))}</Td>
                  )}
                  {view === "hoje" && <Td>{estagio ? ESTAGIO_LABEL[estagio] : "—"}</Td>}
                  <Td>
                    <Badge label={l.status} />
                  </Td>
                  <Td>
                    <CopyMessageButton mensagem={mensagem} />
                  </Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/financeiro/${l.id}`}
                        className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
                      >
                        Editar
                      </Link>
                      {l.status === "Pendente" && (
                        <form action={marcarPagoAction}>
                          <button type="submit" className="text-sm font-medium text-emerald-600 underline hover:text-emerald-700">
                            Marcar pago
                          </button>
                        </form>
                      )}
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </div>
  );
}
