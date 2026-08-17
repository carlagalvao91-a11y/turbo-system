import { prisma } from "@/lib/prisma";
import { Card, PageHeader } from "@/components/ui";
import { ContratoForm } from "../contrato-form";
import { createContrato } from "../actions";

export const dynamic = "force-dynamic";

export default async function NovoContratoPage() {
  const clientes = await prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } });

  return (
    <div>
      <PageHeader title="Novo contrato" />
      <Card className="p-6">
        <ContratoForm clientes={clientes} action={createContrato} />
      </Card>
    </div>
  );
}
