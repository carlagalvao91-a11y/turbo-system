import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button, Card, PageHeader } from "@/components/ui";
import { PrazoForm } from "../prazo-form";
import { deletePrazo, updatePrazo } from "../actions";

export default async function EditarPrazoPage({ params }: PageProps<"/prazos/[id]">) {
  const { id } = await params;
  const [prazo, clientes] = await Promise.all([
    prisma.prazoTarefa.findUnique({ where: { id } }),
    prisma.cliente.findMany({ orderBy: { nome: "asc" } }),
  ]);
  if (!prazo) notFound();

  const action = updatePrazo.bind(null, id);
  const removeAction = deletePrazo.bind(null, id);

  return (
    <div>
      <PageHeader title="Editar prazo/tarefa" />
      <Card className="p-6">
        <PrazoForm prazo={prazo} clientes={clientes} action={action} />
      </Card>

      <form action={removeAction} className="mt-4">
        <Button type="submit" variant="danger">
          Excluir prazo/tarefa
        </Button>
      </form>
    </div>
  );
}
