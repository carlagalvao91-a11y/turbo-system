import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button, Card, PageHeader } from "@/components/ui";
import { DemandaForm } from "../demanda-form";
import { deleteDemanda, updateDemanda } from "../actions";

export default async function EditarDemandaPage({ params }: PageProps<"/demandas/[id]">) {
  const { id } = await params;
  const [demanda, clientes] = await Promise.all([
    prisma.demanda.findUnique({ where: { id } }),
    prisma.cliente.findMany({ orderBy: { nome: "asc" } }),
  ]);
  if (!demanda) notFound();

  const action = updateDemanda.bind(null, id);
  const removeAction = deleteDemanda.bind(null, id);

  return (
    <div>
      <PageHeader title="Editar demanda" />
      <Card className="p-6">
        <DemandaForm demanda={demanda} clientes={clientes} action={action} />
      </Card>

      <form action={removeAction} className="mt-4">
        <Button type="submit" variant="danger">
          Excluir demanda
        </Button>
      </form>
    </div>
  );
}
