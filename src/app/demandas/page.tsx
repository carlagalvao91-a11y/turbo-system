import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, EmptyState, LinkButton, PageHeader, Table, Td, Th } from "@/components/ui";
import { formatDateBR } from "@/lib/date";
import { formatMoedaBRL } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function DemandasPage() {
  const demandas = await prisma.demanda.findMany({
    include: { cliente: true },
    orderBy: [{ dataSolicitacao: "desc" }],
  });

  return (
    <div>
      <PageHeader
        title="Demandas (avulsos)"
        description="Serviços avulsos solicitados pelos clientes."
        action={<LinkButton href="/demandas/novo">+ Nova demanda</LinkButton>}
      />

      {demandas.length === 0 ? (
        <EmptyState>
          Nenhuma demanda cadastrada ainda.
          <LinkButton href="/demandas/novo" className="mt-2">
            Criar a primeira demanda
          </LinkButton>
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Cliente</Th>
              <Th>Título</Th>
              <Th>Valor</Th>
              <Th>Solicitada em</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {demandas.map((d) => (
              <tr key={d.id}>
                <Td className="font-medium text-zinc-900 dark:text-zinc-50">{d.cliente.nome}</Td>
                <Td>{d.titulo}</Td>
                <Td>{d.valor != null ? formatMoedaBRL(d.valor) : "—"}</Td>
                <Td>{formatDateBR(d.dataSolicitacao)}</Td>
                <Td>
                  <Badge label={d.status} />
                </Td>
                <Td>
                  <Link href={`/demandas/${d.id}`} className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50">
                    Editar
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
