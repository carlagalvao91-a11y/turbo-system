import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { Card, PageHeader } from "@/components/ui";
import { estaVencido, getEstagioHoje } from "@/lib/billing";

export default async function Home() {
  const [clientes, contratosAtivos, demandasAbertas, prazosPendentes, lancamentosAbertos] = await Promise.all([
    prisma.cliente.count({ where: { ativo: true } }),
    prisma.contrato.count({ where: { status: "Ativo" } }),
    prisma.demanda.count({ where: { status: { in: ["Aberta", "Em andamento"] } } }),
    prisma.prazoTarefa.count({ where: { status: "Pendente" } }),
    prisma.lancamento.findMany({ where: { status: "Pendente" }, select: { dataVencimento: true, status: true } }),
  ]);

  const cobrarHoje = lancamentosAbertos.filter((l) => getEstagioHoje(l.dataVencimento, l.status) !== null).length;
  const vencidos = lancamentosAbertos.filter((l) => estaVencido(l.dataVencimento, l.status)).length;

  const stats = [
    { label: "Clientes ativos", value: clientes, href: "/clientes" },
    { label: "Contratos ativos", value: contratosAtivos, href: "/contratos" },
    { label: "Demandas em aberto", value: demandasAbertas, href: "/demandas" },
    { label: "Prazos pendentes", value: prazosPendentes, href: "/prazos" },
    { label: "Cobrar hoje (A/B/C/D)", value: cobrarHoje, href: "/financeiro?view=hoje" },
    { label: "Lançamentos vencidos", value: vencidos, href: "/financeiro?view=vencidos" },
  ];

  return (
    <div>
      <PageHeader
        title="Visão geral"
        description="Clientes, contratos, demandas, prazos e financeiro em um só lugar."
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{s.label}</p>
              <p className="mt-2 text-3xl font-semibold text-zinc-900 dark:text-zinc-50">{s.value}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Rotina sugerida</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-zinc-600 dark:text-zinc-300">
          <li>Cadastre/atualize o cliente em <Link className="underline" href="/clientes">Clientes</Link>.</li>
          <li>Se for cliente fixo, crie/ative um contrato em <Link className="underline" href="/contratos">Contratos</Link>.</li>
          <li>No início do mês, gere os lançamentos de mensalidade no <Link className="underline" href="/financeiro">Financeiro</Link> (um por cliente).</li>
          <li>Para serviços avulsos, crie uma <Link className="underline" href="/demandas">Demanda</Link> e o lançamento correspondente no Financeiro.</li>
          <li>Use as views do Financeiro (A/B/C/D) para cobrar por e-mail/WhatsApp.</li>
        </ol>
      </Card>
    </div>
  );
}
