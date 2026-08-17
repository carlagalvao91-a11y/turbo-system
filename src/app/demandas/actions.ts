"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const demandaSchema = z.object({
  clienteId: z.string().trim().min(1, "Selecione um cliente"),
  titulo: z.string().trim().min(1, "Informe o título da demanda"),
  descricao: z.string().trim().optional(),
  valor: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().positive().optional()),
  status: z.enum(["Aberta", "Em andamento", "Concluída", "Cancelada"]),
  dataSolicitacao: z.coerce.date(),
  dataEntrega: z.preprocess((v) => (v ? v : undefined), z.coerce.date().optional()),
  observacoes: z.string().trim().optional(),
});

function parseDemanda(formData: FormData) {
  return demandaSchema.parse({
    clienteId: formData.get("clienteId"),
    titulo: formData.get("titulo"),
    descricao: formData.get("descricao") || undefined,
    valor: formData.get("valor"),
    status: formData.get("status"),
    dataSolicitacao: formData.get("dataSolicitacao"),
    dataEntrega: formData.get("dataEntrega") || undefined,
    observacoes: formData.get("observacoes") || undefined,
  });
}

export async function createDemanda(formData: FormData) {
  const data = parseDemanda(formData);
  await prisma.demanda.create({ data });
  revalidatePath("/demandas");
  redirect("/demandas");
}

export async function updateDemanda(id: string, formData: FormData) {
  const data = parseDemanda(formData);
  await prisma.demanda.update({ where: { id }, data });
  revalidatePath("/demandas");
  revalidatePath(`/demandas/${id}`);
  redirect("/demandas");
}

export async function deleteDemanda(id: string) {
  await prisma.demanda.delete({ where: { id } });
  revalidatePath("/demandas");
  redirect("/demandas");
}
