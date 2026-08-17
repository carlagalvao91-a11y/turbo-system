import { prisma } from "@/lib/prisma";
import { Card, PageHeader } from "@/components/ui";
import { PrazoForm } from "../prazo-form";
import { createPrazo } from "../actions";

export const dynamic = "force-dynamic";

export default async function NovoPrazoPage() {
  const clientes = await prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } });

  return (
    <div>
      <PageHeader title="Novo prazo/tarefa" />
      <Card className="p-6">
        <PrazoForm clientes={clientes} action={createPrazo} />
      </Card>
    </div>
  );
}
