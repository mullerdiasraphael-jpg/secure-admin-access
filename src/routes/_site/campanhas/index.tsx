import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { CampanhaCard } from "@/components/site/CampanhaCard";
import { EmptyState } from "@/components/site/EmptyState";
import { campanhasQuery } from "@/lib/campanhas";
import { cn } from "@/lib/utils";

const filtros = [
  { id: "todas", label: "Todas" },
  { id: "ativas", label: "Ativas" },
  { id: "encerradas", label: "Encerradas" },
] as const;

export const Route = createFileRoute("/_site/campanhas/")({
  validateSearch: zodValidator(z.object({ filtro: fallback(z.string(), "todas").default("todas") })),
  head: () => ({ meta: [{ title: "Campanhas — Adega Boca Seca" }, { name: "description", content: "Todas as campanhas da Adega Boca Seca." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(campanhasQuery()),
  component: Campanhas,
  errorComponent: () => <div className="p-10 text-center text-muted-foreground">Não foi possível carregar as campanhas.</div>,
  notFoundComponent: () => <div className="p-10 text-center">Página não encontrada.</div>,
});

function Campanhas() {
  const { filtro } = Route.useSearch();
  const { data } = useSuspenseQuery(campanhasQuery());
  const lista = data.filter((c) => (filtro === "ativas" ? c.status === "ativa" : filtro === "encerradas" ? c.status === "encerrada" : true));
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-3xl font-bold">Campanhas</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {filtros.map((f) => (
          <Link key={f.id} to="/campanhas" search={{ filtro: f.id }}
            className={cn("rounded-full border px-4 py-1.5 text-sm", filtro === f.id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {f.label}
          </Link>
        ))}
      </div>
      <div className="mt-8">
        {lista.length === 0 ? <EmptyState>Nenhuma campanha encontrada neste filtro.</EmptyState> : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{lista.map((c) => <CampanhaCard key={c.id} c={c} />)}</div>
        )}
      </div>
    </div>
  );
}
