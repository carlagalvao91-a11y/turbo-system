import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, PageHeader } from "@/components/ui";
import { ClienteForm } from "../cliente-form";
import { updateCliente } from "../actions";

export default async function EditarClientePage({ params }: PageProps<"/clientes/[id]">) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({ where: { id } });
  if (!cliente) notFound();

  const action = updateCliente.bind(null, id);

  return (
    <div>
      <PageHeader title={cliente.nome} description="Editar cliente" />
      <Card className="p-6">
        <ClienteForm cliente={cliente} action={action} />
      </Card>
    </div>
  );
}
