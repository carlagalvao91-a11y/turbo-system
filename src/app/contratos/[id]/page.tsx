import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button, Card, PageHeader } from "@/components/ui";
import { ContratoForm } from "../contrato-form";
import { deleteContrato, updateContrato } from "../actions";

export default async function EditarContratoPage({ params }: PageProps<"/contratos/[id]">) {
  const { id } = await params;
  const [contrato, clientes] = await Promise.all([
    prisma.contrato.findUnique({ where: { id } }),
    prisma.cliente.findMany({ orderBy: { nome: "asc" } }),
  ]);
  if (!contrato) notFound();

  const action = updateContrato.bind(null, id);
  const removeAction = deleteContrato.bind(null, id);

  return (
    <div>
      <PageHeader title="Editar contrato" />
      <Card className="p-6">
        <ContratoForm contrato={contrato} clientes={clientes} action={action} />
      </Card>

      <form action={removeAction} className="mt-4">
        <Button type="submit" variant="danger">
          Excluir contrato
        </Button>
      </form>
    </div>
  );
}
