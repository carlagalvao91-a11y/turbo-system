import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { toDateInputValue } from "@/lib/date";
import type { Cliente, Demanda } from "@/generated/prisma/client";

export function DemandaForm({
  demanda,
  clientes,
  action,
}: {
  demanda?: Demanda;
  clientes: Cliente[];
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-4">
      <Field label="Cliente *">
        <Select name="clienteId" required defaultValue={demanda?.clienteId ?? ""}>
          <option value="" disabled>
            Selecione um cliente
          </option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Título *" hint="Ex.: Abertura de empresa, revisão de folha, etc.">
        <Input name="titulo" required defaultValue={demanda?.titulo} />
      </Field>

      <Field label="Descrição">
        <Textarea name="descricao" rows={3} defaultValue={demanda?.descricao ?? ""} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Valor (R$)" hint="Deixe em branco se ainda não orçado">
          <Input type="number" step="0.01" min="0" name="valor" defaultValue={demanda?.valor ?? ""} />
        </Field>
        <Field label="Status">
          <Select name="status" defaultValue={demanda?.status ?? "Aberta"}>
            <option value="Aberta">Aberta</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Concluída">Concluída</option>
            <option value="Cancelada">Cancelada</option>
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Data da solicitação *">
          <Input
            type="date"
            name="dataSolicitacao"
            required
            defaultValue={toDateInputValue(demanda?.dataSolicitacao ?? new Date())}
          />
        </Field>
        <Field label="Data de entrega">
          <Input
            type="date"
            name="dataEntrega"
            defaultValue={demanda?.dataEntrega ? toDateInputValue(demanda.dataEntrega) : ""}
          />
        </Field>
      </div>

      <Field label="Observações">
        <Textarea name="observacoes" rows={2} defaultValue={demanda?.observacoes ?? ""} />
      </Field>

      <div className="mt-2 flex gap-2">
        <Button type="submit">{demanda ? "Salvar alterações" : "Criar demanda"}</Button>
      </div>
    </form>
  );
}
