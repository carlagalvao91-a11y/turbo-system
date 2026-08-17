import { Button, Field, Input, Textarea } from "@/components/ui";
import type { Cliente } from "@/generated/prisma/client";

export function ClienteForm({
  cliente,
  action,
}: {
  cliente?: Cliente;
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-4">
      <Field label="Nome *">
        <Input name="nome" required defaultValue={cliente?.nome} placeholder="Nome do cliente" />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="CPF/CNPJ">
          <Input name="documento" defaultValue={cliente?.documento ?? ""} placeholder="000.000.000-00" />
        </Field>
        <Field label="WhatsApp">
          <Input name="whatsapp" defaultValue={cliente?.whatsapp ?? ""} placeholder="(11) 99999-9999" />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="E-mail">
          <Input type="email" name="email" defaultValue={cliente?.email ?? ""} placeholder="cliente@email.com" />
        </Field>
        <Field label="Cora Customer ID" hint="Preenchido pela integração com o Cora.">
          <Input name="coraCustomerId" defaultValue={cliente?.coraCustomerId ?? ""} placeholder="cus_..." />
        </Field>
      </div>

      <Field label="Endereço">
        <Input name="endereco" defaultValue={cliente?.endereco ?? ""} />
      </Field>

      <Field label="Observações">
        <Textarea name="observacoes" rows={3} defaultValue={cliente?.observacoes ?? ""} />
      </Field>

      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          name="ativo"
          defaultChecked={cliente?.ativo ?? true}
          className="h-4 w-4 rounded border-zinc-300"
        />
        Cliente ativo
      </label>

      <div className="mt-2 flex gap-2">
        <Button type="submit">{cliente ? "Salvar alterações" : "Cadastrar cliente"}</Button>
      </div>
    </form>
  );
}
