"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { monthDueDate, today } from "@/lib/date";

const optionalStr = (v: FormDataEntryValue | null) => (v ? String(v) : undefined);

const lancamentoSchema = z.object({
  clienteId: z.string().trim().min(1, "Selecione um cliente"),
  contratoId: z.preprocess((v) => (v ? v : undefined), z.string().trim().optional()),
  demandaId: z.preprocess((v) => (v ? v : undefined), z.string().trim().optional()),
  descricao: z.string().trim().min(1, "Informe a descrição"),
  valor: z.coerce.number().positive("Informe um valor válido"),
  dataEmissao: z.coerce.date(),
  dataVencimento: z.coerce.date(),
  dataPagamento: z.preprocess((v) => (v ? v : undefined), z.coerce.date().optional()),
  status: z.enum(["Pendente", "Pago", "Cancelado"]),
  coraChargeId: z.string().trim().optional(),
  statusCora: z.string().trim().optional(),
  linkBoletoPix: z.string().trim().optional(),
  pixCopiaCola: z.string().trim().optional(),
  linhaDigitavel: z.string().trim().optional(),
  observacoes: z.string().trim().optional(),
});

function parseLancamento(formData: FormData) {
  return lancamentoSchema.parse({
    clienteId: formData.get("clienteId"),
    contratoId: formData.get("contratoId") || undefined,
    demandaId: formData.get("demandaId") || undefined,
    descricao: formData.get("descricao"),
    valor: formData.get("valor"),
    dataEmissao: formData.get("dataEmissao"),
    dataVencimento: formData.get("dataVencimento"),
    dataPagamento: formData.get("dataPagamento") || undefined,
    status: formData.get("status"),
    coraChargeId: optionalStr(formData.get("coraChargeId")),
    statusCora: optionalStr(formData.get("statusCora")),
    linkBoletoPix: optionalStr(formData.get("linkBoletoPix")),
    pixCopiaCola: optionalStr(formData.get("pixCopiaCola")),
    linhaDigitavel: optionalStr(formData.get("linhaDigitavel")),
    observacoes: optionalStr(formData.get("observacoes")),
  });
}

export async function createLancamento(formData: FormData) {
  const data = parseLancamento(formData);
  await prisma.lancamento.create({ data });
  revalidatePath("/financeiro");
  redirect("/financeiro");
}

export async function updateLancamento(id: string, formData: FormData) {
  const data = parseLancamento(formData);
  await prisma.lancamento.update({ where: { id }, data });
  revalidatePath("/financeiro");
  revalidatePath(`/financeiro/${id}`);
  redirect("/financeiro");
}

export async function deleteLancamento(id: string) {
  await prisma.lancamento.delete({ where: { id } });
  revalidatePath("/financeiro");
  redirect("/financeiro");
}

export async function marcarComoPago(id: string) {
  await prisma.lancamento.update({
    where: { id },
    data: { status: "Pago", dataPagamento: today() },
  });
  revalidatePath("/financeiro");
}

/**
 * Gera um lançamento de mensalidade para cada contrato ativo que ainda não
 * tenha um lançamento no mês/ano corrente, usando o dia de vencimento do contrato.
 */
export async function gerarMensalidadesDoMes() {
  const now = today();
  const year = now.getUTCFullYear();
  const monthIndex = now.getUTCMonth();
  const inicioMes = new Date(Date.UTC(year, monthIndex, 1));
  const inicioProximoMes = new Date(Date.UTC(year, monthIndex + 1, 1));

  const contratosAtivos = await prisma.contrato.findMany({ where: { status: "Ativo" } });

  let criados = 0;
  for (const contrato of contratosAtivos) {
    const jaExiste = await prisma.lancamento.findFirst({
      where: {
        contratoId: contrato.id,
        dataVencimento: { gte: inicioMes, lt: inicioProximoMes },
      },
      select: { id: true },
    });
    if (jaExiste) continue;

    const dataVencimento = monthDueDate(year, monthIndex, contrato.diaVencimento);
    await prisma.lancamento.create({
      data: {
        clienteId: contrato.clienteId,
        contratoId: contrato.id,
        descricao: contrato.descricao,
        valor: contrato.valorMensal,
        dataEmissao: now,
        dataVencimento,
        status: "Pendente",
      },
    });
    criados++;
  }

  revalidatePath("/financeiro");
  redirect(`/financeiro?view=hoje&gerados=${criados}`);
}
