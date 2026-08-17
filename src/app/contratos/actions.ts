"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const contratoSchema = z.object({
  clienteId: z.string().trim().min(1, "Selecione um cliente"),
  descricao: z.string().trim().min(1, "Informe a descrição do contrato"),
  valorMensal: z.coerce.number().positive("Informe um valor válido"),
  diaVencimento: z.coerce.number().int().min(1).max(31),
  dataInicio: z.coerce.date(),
  dataFim: z.preprocess((v) => (v ? v : undefined), z.coerce.date().optional()),
  status: z.enum(["Ativo", "Inativo"]),
  observacoes: z.string().trim().optional(),
});

function parseContrato(formData: FormData) {
  return contratoSchema.parse({
    clienteId: formData.get("clienteId"),
    descricao: formData.get("descricao"),
    valorMensal: formData.get("valorMensal"),
    diaVencimento: formData.get("diaVencimento"),
    dataInicio: formData.get("dataInicio"),
    dataFim: formData.get("dataFim") || undefined,
    status: formData.get("status"),
    observacoes: formData.get("observacoes") || undefined,
  });
}

export async function createContrato(formData: FormData) {
  const data = parseContrato(formData);
  await prisma.contrato.create({ data });
  revalidatePath("/contratos");
  redirect("/contratos");
}

export async function updateContrato(id: string, formData: FormData) {
  const data = parseContrato(formData);
  await prisma.contrato.update({ where: { id }, data });
  revalidatePath("/contratos");
  revalidatePath(`/contratos/${id}`);
  redirect("/contratos");
}

export async function deleteContrato(id: string) {
  await prisma.contrato.delete({ where: { id } });
  revalidatePath("/contratos");
  redirect("/contratos");
}
