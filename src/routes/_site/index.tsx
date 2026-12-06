import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { CampanhaCard } from "@/components/site/CampanhaCard";
import { EmptyState } from "@/components/site/EmptyState";
import { campanhasQuery, type CampanhaComProgresso } from "@/lib/campanhas";
import logo from "@/assets/adega-boca-seca-logo.png.asset.json";

export const Route = createFileRoute("/_site/")({
  head: () => ({ meta: [{ title: "Adega Boca Seca — Campanhas" }, { name: "description", content: "Confira as campanhas ativas da Adega Boca Seca." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(campanhasQuery()),
  component: Home,
  errorComponent: () => <div className="p-10 text-center text-muted-foreground">Não foi possível carregar as campanhas.</div>,
  notFoundComponent: () => <div className="p-10 text-center">Página não encontrada.</div>,
});

function Home() {
  const { data } = useSuspenseQuery(campanhasQuery());
  const ativas = data.filter((c) => c.status === "ativa");
  const destaque = ativas.filter((c) => c.destaque);
  const encerradas = data.filter((c) => c.status === "encerrada");
  return (
    <>
      <section className="border-b bg-[radial-gradient(ellipse_at_top,var(--accent),transparent_70%)]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-primary">Adega Boca Seca</p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">Escolha seus números e concorra a prêmios da adega</h1>
            <p className="mt-4 max-w-md text-muted-foreground">Acompanhe as campanhas, veja o progresso em tempo real e escolha seus números da sorte.</p>
            <Button asChild size="lg" className="mt-6"><Link to="/campanhas">Ver campanhas</Link></Button>
          </div>
          <img src={logo.url} alt="Logo Adega Boca Seca" className="mx-auto w-full max-w-md" />
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12">
        {destaque.length > 0 && <Secao titulo="Em destaque" itens={destaque} />}
        <Secao titulo="Campanhas ativas" itens={ativas} vazio="Nenhuma campanha ativa no momento. Volte em breve!" />
        {encerradas.length > 0 && <Secao titulo="Campanhas encerradas" itens={encerradas} />}
      </div>
    </>
  );
}

function Secao({ titulo, itens, vazio }: { titulo: string; itens: CampanhaComProgresso[]; vazio?: string }) {
  return (
    <section>
      <h2 className="mb-5 font-display text-2xl font-semibold">{titulo}</h2>
      {itens.length === 0 ? <EmptyState>{vazio}</EmptyState> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{itens.map((c) => <CampanhaCard key={c.id} c={c} />)}</div>
      )}
    </section>
  );
}
