import { addDays, diffInDays, formatDateBR, today } from "@/lib/date";

export type Estagio = "A" | "B" | "C" | "D";

export const ESTAGIO_LABEL: Record<Estagio, string> = {
  A: "A — 5 dias antes do vencimento",
  B: "B — Dia do vencimento",
  C: "C — 2 dias após o vencimento",
  D: "D — 30 dias após (aviso de protesto aos 45)",
};

export const STATUS_ABERTO = ["Pendente"] as const;

export function estaAberto(status: string): boolean {
  return status !== "Pago" && status !== "Cancelado";
}

/** Days between the due date and today. Positive = overdue, negative = still ahead. */
export function diasDoVencimento(dataVencimento: Date): number {
  return diffInDays(today(), dataVencimento);
}

/** Which of the A/B/C/D collection stages a lançamento is in *today*, if any. */
export function getEstagioHoje(dataVencimento: Date, status: string): Estagio | null {
  if (!estaAberto(status)) return null;
  const diff = diasDoVencimento(dataVencimento);
  if (diff === -5) return "A";
  if (diff === 0) return "B";
  if (diff === 2) return "C";
  if (diff === 30) return "D";
  return null;
}

export function getDataProtesto(dataVencimento: Date): Date {
  return addDays(dataVencimento, 45);
}

export function getDiasEmAtraso(dataVencimento: Date): number {
  return Math.max(0, diasDoVencimento(dataVencimento));
}

export function estaVencido(dataVencimento: Date, status: string): boolean {
  return estaAberto(status) && diasDoVencimento(dataVencimento) > 0;
}

export function estaAVencerEm7Dias(dataVencimento: Date, status: string): boolean {
  if (!estaAberto(status)) return false;
  const diff = diasDoVencimento(dataVencimento);
  return diff >= -7 && diff <= 0;
}

export function estaEmControleDeProtesto(dataVencimento: Date, status: string): boolean {
  if (!estaAberto(status)) return false;
  return getDiasEmAtraso(dataVencimento) >= 30;
}

interface MensagemInput {
  clienteNome: string;
  descricao: string;
  valor: number;
  dataVencimento: Date;
  link?: string | null;
  pix?: string | null;
}

export function formatMoedaBRL(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Builds the ready-to-copy WhatsApp/e-mail collection message for a given stage. */
export function gerarMensagemCobranca(estagio: Estagio | null, input: MensagemInput): string {
  const { clienteNome, descricao, valor, dataVencimento } = input;
  const valorFmt = formatMoedaBRL(valor);
  const vencimentoFmt = formatDateBR(dataVencimento);
  const linkTrecho = input.link ? `\nLink para pagamento: ${input.link}` : "";
  const pixTrecho = input.pix ? `\nPix copia e cola: ${input.pix}` : "";
  const pagamentoTrecho = `${linkTrecho}${pixTrecho}`;

  switch (estagio) {
    case "A":
      return `Olá, ${clienteNome}! Tudo bem? Passando para lembrar que sua fatura referente a "${descricao}", no valor de ${valorFmt}, vence em ${vencimentoFmt} (daqui a 5 dias).${pagamentoTrecho}\nQualquer dúvida, estou à disposição!`;
    case "B":
      return `Olá, ${clienteNome}! Hoje é o vencimento da sua fatura referente a "${descricao}", no valor de ${valorFmt}.${pagamentoTrecho}\nObrigado!`;
    case "C":
      return `Olá, ${clienteNome}, tudo bem? Notei que a fatura referente a "${descricao}" (venc. ${vencimentoFmt}), no valor de ${valorFmt}, ainda consta em aberto. Poderia verificar, por favor?${pagamentoTrecho}`;
    case "D": {
      const protestoFmt = formatDateBR(getDataProtesto(dataVencimento));
      return `Olá, ${clienteNome}. Sua fatura referente a "${descricao}", no valor de ${valorFmt}, venceu em ${vencimentoFmt} e está em atraso há 30 dias. Para evitar o protesto, previsto para ${protestoFmt}, pedimos a regularização o quanto antes.${pagamentoTrecho}`;
    }
    default: {
      const dias = getDiasEmAtraso(dataVencimento);
      if (dias > 0) {
        return `Olá, ${clienteNome}, sua fatura referente a "${descricao}", no valor de ${valorFmt}, venceu em ${vencimentoFmt} e está ${dias} dia(s) em atraso.${pagamentoTrecho}`;
      }
      return `Olá, ${clienteNome}! Sua fatura referente a "${descricao}", no valor de ${valorFmt}, vence em ${vencimentoFmt}.${pagamentoTrecho}`;
    }
  }
}
