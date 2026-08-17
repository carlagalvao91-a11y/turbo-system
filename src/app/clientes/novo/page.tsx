import { PageHeader, Card } from "@/components/ui";
import { ClienteForm } from "../cliente-form";
import { createCliente } from "../actions";

export default function NovoClientePage() {
  return (
    <div>
      <PageHeader title="Novo cliente" />
      <Card className="p-6">
        <ClienteForm action={createCliente} />
      </Card>
    </div>
  );
}
