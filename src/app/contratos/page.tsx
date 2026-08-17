import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, EmptyState, LinkButton, PageHeader, Table, Td, Th } from "@/components/ui";
import { formatMoedaBRL } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function ContratosPage() {
  const contratos = await prisma.contrato.findMany({
    include: { cliente: true },
    orderBy: [{ status: "asc" }, { cliente: { nome: "asc" } }],
  });

  return (
    <div>
      <PageHeader
        title="Contratos (Mensalidades)"
        description="Contratos recorrentes de clientes fixos."
        action={<LinkButton href="/contratos/novo">+ Novo contrato</LinkButton>}
      />

      {contratos.length === 0 ? (
        <EmptyState>
          Nenhum contrato cadastrado ainda.
          <LinkButton href="/contratos/novo" className="mt-2">
            Criar o primeiro contrato
          </LinkButton>
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Cliente</Th>
              <Th>Descrição</Th>
              <Th>Valor mensal</Th>
              <Th>Vencimento</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {contratos.map((c) => (
              <tr key={c.id}>
                <Td className="font-medium text-zinc-900 dark:text-zinc-50">{c.cliente.nome}</Td>
                <Td>{c.descricao}</Td>
                <Td>{formatMoedaBRL(c.valorMensal)}</Td>
                <Td>Dia {c.diaVencimento}</Td>
                <Td>
                  <Badge label={c.status} />
                </Td>
                <Td>
                  <Link href={`/contratos/${c.id}`} className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50">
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
