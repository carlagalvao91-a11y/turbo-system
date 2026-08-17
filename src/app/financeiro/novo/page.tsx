import { prisma } from "@/lib/prisma";
import { Card, PageHeader } from "@/components/ui";
import { LancamentoForm } from "../lancamento-form";
import { createLancamento } from "../actions";

export const dynamic = "force-dynamic";

export default async function NovoLancamentoPage() {
  const [clientes, contratos, demandas] = await Promise.all([
    prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } }),
    prisma.contrato.findMany({ where: { status: "Ativo" }, include: { cliente: true }, orderBy: { descricao: "asc" } }),
    prisma.demanda.findMany({
      where: { status: { in: ["Aberta", "Em andamento"] } },
      include: { cliente: true },
      orderBy: { titulo: "asc" },
    }),
  ]);

  return (
    <div>
      <PageHeader title="Novo lançamento" />
      <Card className="p-6">
        <LancamentoForm clientes={clientes} contratos={contratos} demandas={demandas} action={createLancamento} />
      </Card>
    </div>
  );
}
