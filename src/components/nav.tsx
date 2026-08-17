"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/financeiro", label: "Financeiro" },
  { href: "/clientes", label: "Clientes" },
  { href: "/contratos", label: "Contratos" },
  { href: "/demandas", label: "Demandas" },
  { href: "/prazos", label: "Prazos & Tarefas" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-3">
        <Link href="/" className="mr-4 shrink-0 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Meu Sistema
        </Link>
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
