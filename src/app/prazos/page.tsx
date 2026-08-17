import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, EmptyState, LinkButton, PageHeader, Table, Td, Th } from "@/components/ui";
import { formatDateBR } from "@/lib/date";

export const dynamic = "force-dynamic";

export default async function PrazosPage() {
  const prazos = await prisma.prazoTarefa.findMany({
    include: { cliente: true },
    orderBy: [{ dataPrazo: "asc" }],
  });

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  return (
    <div>
      <PageHeader
        title="Prazos & Tarefas"
        description="Prazos legais e tarefas internas (FGTS, DCTFWeb, eSocial, 13º, DIRF, RAIS...)."
        action={<LinkButton href="/prazos/novo">+ Novo prazo</LinkButton>}
      />

      {prazos.length === 0 ? (
        <EmptyState>
          Nenhum prazo cadastrado ainda.
          <LinkButton href="/prazos/novo" className="mt-2">
            Criar o primeiro prazo
          </LinkButton>
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Prazo</Th>
              <Th>Título</Th>
              <Th>Tipo</Th>
              <Th>Cliente</Th>
              <Th>Responsável</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {prazos.map((p) => {
              const atrasada = p.status === "Pendente" && new Date(p.dataPrazo) < hoje;
              return (
                <tr key={p.id}>
                  <Td>{formatDateBR(p.dataPrazo)}</Td>
                  <Td className="font-medium text-zinc-900 dark:text-zinc-50">{p.titulo}</Td>
                  <Td>{p.tipo || "—"}</Td>
                  <Td>{p.cliente?.nome || "—"}</Td>
                  <Td>{p.responsavel || "—"}</Td>
                  <Td>
                    <Badge label={atrasada ? "Atrasada" : p.status} />
                  </Td>
                  <Td>
                    <Link href={`/prazos/${p.id}`} className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50">
                      Editar
                    </Link>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </div>
  );
}
