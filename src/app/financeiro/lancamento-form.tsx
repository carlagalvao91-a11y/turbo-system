import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { toDateInputValue } from "@/lib/date";
import type { Cliente, Contrato, Demanda, Lancamento } from "@/generated/prisma/client";

export function LancamentoForm({
  lancamento,
  clientes,
  contratos,
  demandas,
  action,
}: {
  lancamento?: Lancamento;
  clientes: Cliente[];
  contratos: (Contrato & { cliente: Cliente })[];
  demandas: (Demanda & { cliente: Cliente })[];
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Cliente *">
          <Select name="clienteId" required defaultValue={lancamento?.clienteId ?? ""}>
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
        <Field label="Status">
          <Select name="status" defaultValue={lancamento?.status ?? "Pendente"}>
            <option value="Pendente">Pendente</option>
            <option value="Pago">Pago</option>
            <option value="Cancelado">Cancelado</option>
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Contrato (mensalidade)" hint="Opcional — vincula este lançamento a um contrato">
          <Select name="contratoId" defaultValue={lancamento?.contratoId ?? ""}>
            <option value="">— Nenhum —</option>
            {contratos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.cliente.nome} — {c.descricao}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Demanda (avulso)" hint="Opcional — vincula este lançamento a uma demanda">
          <Select name="demandaId" defaultValue={lancamento?.demandaId ?? ""}>
            <option value="">— Nenhuma —</option>
            {demandas.map((d) => (
              <option key={d.id} value={d.id}>
                {d.cliente.nome} — {d.titulo}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Descrição *">
        <Input name="descricao" required defaultValue={lancamento?.descricao} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Valor (R$) *">
          <Input type="number" step="0.01" min="0" name="valor" required defaultValue={lancamento?.valor} />
        </Field>
        <Field label="Emissão *">
          <Input
            type="date"
            name="dataEmissao"
            required
            defaultValue={toDateInputValue(lancamento?.dataEmissao ?? new Date())}
          />
        </Field>
        <Field label="Vencimento *">
          <Input
            type="date"
            name="dataVencimento"
            required
            defaultValue={lancamento ? toDateInputValue(lancamento.dataVencimento) : undefined}
          />
        </Field>
      </div>

      <Field label="Data de pagamento" hint="Preencha ao dar baixa manual">
        <Input
          type="date"
          name="dataPagamento"
          defaultValue={lancamento?.dataPagamento ? toDateInputValue(lancamento.dataPagamento) : ""}
        />
      </Field>

      <fieldset className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <legend className="px-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">Integração Cora</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Cora Charge ID">
            <Input name="coraChargeId" defaultValue={lancamento?.coraChargeId ?? ""} />
          </Field>
          <Field label="Status Cora">
            <Input name="statusCora" defaultValue={lancamento?.statusCora ?? ""} />
          </Field>
          <Field label="Link boleto/Pix">
            <Input name="linkBoletoPix" defaultValue={lancamento?.linkBoletoPix ?? ""} />
          </Field>
          <Field label="Linha digitável">
            <Input name="linhaDigitavel" defaultValue={lancamento?.linhaDigitavel ?? ""} />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Pix copia e cola">
            <Textarea name="pixCopiaCola" rows={2} defaultValue={lancamento?.pixCopiaCola ?? ""} />
          </Field>
        </div>
      </fieldset>

      <Field label="Observações">
        <Textarea name="observacoes" rows={2} defaultValue={lancamento?.observacoes ?? ""} />
      </Field>

      <div className="mt-2 flex gap-2">
        <Button type="submit">{lancamento ? "Salvar alterações" : "Criar lançamento"}</Button>
      </div>
    </form>
  );
}
