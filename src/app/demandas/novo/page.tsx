import { prisma } from "@/lib/prisma";
import { Card, PageHeader } from "@/components/ui";
import { DemandaForm } from "../demanda-form";
import { createDemanda } from "../actions";

export const dynamic = "force-dynamic";

export default async function NovaDemandaPage() {
  const clientes = await prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } });

  return (
    <div>
      <PageHeader title="Nova demanda" />
      <Card className="p-6">
        <DemandaForm clientes={clientes} action={createDemanda} />
      </Card>
    </div>
  );
}
