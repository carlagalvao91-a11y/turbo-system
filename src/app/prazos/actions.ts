"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const prazoSchema = z.object({
  titulo: z.string().trim().min(1, "Informe o título"),
  descricao: z.string().trim().optional(),
  clienteId: z.preprocess((v) => (v ? v : undefined), z.string().trim().optional()),
  tipo: z.string().trim().optional(),
  dataPrazo: z.coerce.date(),
  status: z.enum(["Pendente", "Concluída"]),
  responsavel: z.string().trim().optional(),
});

function parsePrazo(formData: FormData) {
  return prazoSchema.parse({
    titulo: formData.get("titulo"),
    descricao: formData.get("descricao") || undefined,
    clienteId: formData.get("clienteId") || undefined,
    tipo: formData.get("tipo") || undefined,
    dataPrazo: formData.get("dataPrazo"),
    status: formData.get("status"),
    responsavel: formData.get("responsavel") || undefined,
  });
}

export async function createPrazo(formData: FormData) {
  const data = parsePrazo(formData);
  await prisma.prazoTarefa.create({ data });
  revalidatePath("/prazos");
  redirect("/prazos");
}

export async function updatePrazo(id: string, formData: FormData) {
  const data = parsePrazo(formData);
  await prisma.prazoTarefa.update({ where: { id }, data });
  revalidatePath("/prazos");
  revalidatePath(`/prazos/${id}`);
  redirect("/prazos");
}

export async function deletePrazo(id: string) {
  await prisma.prazoTarefa.delete({ where: { id } });
  revalidatePath("/prazos");
  redirect("/prazos");
}
