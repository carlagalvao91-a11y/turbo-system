import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button, Card, PageHeader } from "@/components/ui";
import { LancamentoForm } from "../lancamento-form";
import { deleteLancamento, updateLancamento } from "../actions";

export default async function EditarLancamentoPage({ params }: PageProps<"/financeiro/[id]">) {
  const { id } = await params;
  const [lancamento, clientes, contratos, demandas] = await Promise.all([
    prisma.lancamento.findUnique({ where: { id } }),
    prisma.cliente.findMany({ orderBy: { nome: "asc" } }),
    prisma.contrato.findMany({ include: { cliente: true }, orderBy: { descricao: "asc" } }),
    prisma.demanda.findMany({ include: { cliente: true }, orderBy: { titulo: "asc" } }),
  ]);
  if (!lancamento) notFound();

  const action = updateLancamento.bind(null, id);
  const removeAction = deleteLancamento.bind(null, id);

  return (
    <div>
      <PageHeader title="Editar lançamento" />
      <Card className="p-6">
        <LancamentoForm lancamento={lancamento} clientes={clientes} contratos={contratos} demandas={demandas} action={action} />
      </Card>

      <form action={removeAction} className="mt-4">
        <Button type="submit" variant="danger">
          Excluir lançamento
        </Button>
      </form>
    </div>
  );
}
