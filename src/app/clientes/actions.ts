"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const clienteSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome do cliente"),
  documento: z.string().trim().optional(),
  email: z.string().trim().optional(),
  whatsapp: z.string().trim().optional(),
  endereco: z.string().trim().optional(),
  coraCustomerId: z.string().trim().optional(),
  observacoes: z.string().trim().optional(),
  ativo: z.coerce.boolean().optional(),
});

function parseCliente(formData: FormData) {
  return clienteSchema.parse({
    nome: formData.get("nome"),
    documento: formData.get("documento") || undefined,
    email: formData.get("email") || undefined,
    whatsapp: formData.get("whatsapp") || undefined,
    endereco: formData.get("endereco") || undefined,
    coraCustomerId: formData.get("coraCustomerId") || undefined,
    observacoes: formData.get("observacoes") || undefined,
    ativo: formData.get("ativo") === "on",
  });
}

export async function createCliente(formData: FormData) {
  const data = parseCliente(formData);
  await prisma.cliente.create({ data });
  revalidatePath("/clientes");
  redirect("/clientes");
}

export async function updateCliente(id: string, formData: FormData) {
  const data = parseCliente(formData);
  await prisma.cliente.update({ where: { id }, data });
  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  redirect("/clientes");
}

// Clientes não podem ser excluídos por aqui: eles são referenciados por
// contratos, demandas e lançamentos financeiros. Use o campo "Ativo" no
// formulário de edição para desativar um cliente sem perder o histórico.
