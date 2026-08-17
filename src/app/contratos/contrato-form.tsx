import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { toDateInputValue } from "@/lib/date";
import type { Cliente, Contrato } from "@/generated/prisma/client";

export function ContratoForm({
  contrato,
  clientes,
  action,
}: {
  contrato?: Contrato;
  clientes: Cliente[];
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-4">
      <Field label="Cliente *">
        <Select name="clienteId" required defaultValue={contrato?.clienteId ?? ""}>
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

      <Field label="Descrição *" hint="Ex.: Mensalidade — Serviços contábeis">
        <Input name="descricao" required defaultValue={contrato?.descricao} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Valor mensal (R$) *">
          <Input type="number" step="0.01" min="0" name="valorMensal" required defaultValue={contrato?.valorMensal} />
        </Field>
        <Field label="Dia de vencimento *" hint="Dia do mês (1–31)">
          <Input type="number" min="1" max="31" name="diaVencimento" required defaultValue={contrato?.diaVencimento ?? 5} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Início do contrato *">
          <Input
            type="date"
            name="dataInicio"
            required
            defaultValue={contrato ? toDateInputValue(contrato.dataInicio) : undefined}
          />
        </Field>
        <Field label="Fim do contrato" hint="Deixe em branco se for por prazo indeterminado">
          <Input type="date" name="dataFim" defaultValue={contrato?.dataFim ? toDateInputValue(contrato.dataFim) : ""} />
        </Field>
      </div>

      <Field label="Status">
        <Select name="status" defaultValue={contrato?.status ?? "Ativo"}>
          <option value="Ativo">Ativo</option>
          <option value="Inativo">Inativo</option>
        </Select>
      </Field>

      <Field label="Observações">
        <Textarea name="observacoes" rows={3} defaultValue={contrato?.observacoes ?? ""} />
      </Field>

      <div className="mt-2 flex gap-2">
        <Button type="submit">{contrato ? "Salvar alterações" : "Criar contrato"}</Button>
      </div>
    </form>
  );
}
