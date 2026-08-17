import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, EmptyState, LinkButton, PageHeader, Table, Td, Th } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const clientes = await prisma.cliente.findMany({ orderBy: { nome: "asc" } });

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Cadastro central de clientes."
        action={<LinkButton href="/clientes/novo">+ Novo cliente</LinkButton>}
      />

      {clientes.length === 0 ? (
        <EmptyState>
          Nenhum cliente cadastrado ainda.
          <LinkButton href="/clientes/novo" className="mt-2">
            Cadastrar o primeiro cliente
          </LinkButton>
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Nome</Th>
              <Th>Documento</Th>
              <Th>Contato</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {clientes.map((c) => (
              <tr key={c.id}>
                <Td className="font-medium text-zinc-900 dark:text-zinc-50">
                  <Link href={`/clientes/${c.id}`} className="hover:underline">
                    {c.nome}
                  </Link>
                </Td>
                <Td>{c.documento || "—"}</Td>
                <Td>
                  <div className="flex flex-col">
                    {c.email && <span>{c.email}</span>}
                    {c.whatsapp && <span className="text-zinc-400">{c.whatsapp}</span>}
                    {!c.email && !c.whatsapp && "—"}
                  </div>
                </Td>
                <Td>
                  <Badge label={c.ativo ? "Ativo" : "Inativo"} />
                </Td>
                <Td>
                  <Link href={`/clientes/${c.id}`} className="text-sm font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50">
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
