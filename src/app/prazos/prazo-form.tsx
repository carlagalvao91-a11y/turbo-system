import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { toDateInputValue } from "@/lib/date";
import type { Cliente, PrazoTarefa } from "@/generated/prisma/client";

const TIPOS = ["FGTS", "DCTFWeb", "eSocial", "13º salário", "DIRF", "RAIS", "Outro"];

export function PrazoForm({
  prazo,
  clientes,
  action,
}: {
  prazo?: PrazoTarefa;
  clientes: Cliente[];
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-4">
      <Field label="Título *">
        <Input name="titulo" required defaultValue={prazo?.titulo} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Cliente" hint="Opcional — deixe em branco para prazos internos">
          <Select name="clienteId" defaultValue={prazo?.clienteId ?? ""}>
            <option value="">— Nenhum —</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tipo">
          <Select name="tipo" defaultValue={prazo?.tipo ?? ""}>
            <option value="">— Selecione —</option>
            {TIPOS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Prazo (data) *">
          <Input type="date" name="dataPrazo" required defaultValue={toDateInputValue(prazo?.dataPrazo ?? new Date())} />
        </Field>
        <Field label="Responsável">
          <Input name="responsavel" defaultValue={prazo?.responsavel ?? ""} />
        </Field>
      </div>

      <Field label="Status">
        <Select name="status" defaultValue={prazo?.status ?? "Pendente"}>
          <option value="Pendente">Pendente</option>
          <option value="Concluída">Concluída</option>
        </Select>
      </Field>

      <Field label="Descrição">
        <Textarea name="descricao" rows={3} defaultValue={prazo?.descricao ?? ""} />
      </Field>

      <div className="mt-2 flex gap-2">
        <Button type="submit">{prazo ? "Salvar alterações" : "Criar prazo/tarefa"}</Button>
      </div>
    </form>
  );
}
