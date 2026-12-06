import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/site/StatusBadge";
import { campanhaQuery, formatBRL, progresso } from "@/lib/campanhas";
import { cn } from "@/lib/utils";
import logo from "@/assets/adega-boca-seca-logo.png.asset.json";

export const Route = createFileRoute("/_site/campanhas/$slug")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(campanhaQuery(params.slug));
    if (!d) throw notFound();
    return { titulo: d.campanha.titulo, descricao: d.campanha.descricao_curta };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.titulo} — Adega Boca Seca` }, { name: "description", content: loaderData.descricao }]
      : [{ title: "Campanha — Adega Boca Seca" }, { name: "robots", content: "noindex" }],
  }),
  component: Detalhe,
  errorComponent: () => <div className="p-10 text-center text-muted-foreground">Não foi possível carregar a campanha.</div>,
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <p>Campanha não encontrada.</p>
      <Link to="/campanhas" className="mt-3 inline-block text-primary">Ver campanhas</Link>
    </div>
  ),
});

function Detalhe() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(campanhaQuery(slug));
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [img, setImg] = useState(0);
  if (!data) return null;
  const { campanha: c, numeros } = data;
  const vendidos = numeros.filter((n) => n.status === "vendido").length;
  const livres = numeros.filter((n) => n.status === "livre").length;
  const pct = progresso(vendidos, c.total_numeros);
  const aberta = c.status === "ativa";
  const toggle = (n: number) => setSel((s) => { const x = new Set(s); x.has(n) ? x.delete(n) : x.add(n); return x; });
  const imagens = c.imagens.length ? c.imagens : [logo.url];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
            <img src={imagens[img]} alt={c.titulo} className={cn("h-full w-full", c.imagens.length ? "object-cover" : "object-contain p-10")} />
          </div>
          {imagens.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {imagens.map((u, i) => (
                <button key={u} onClick={() => setImg(i)} className={cn("h-16 w-20 shrink-0 overflow-hidden rounded border", i === img && "border-primary")}>
                  <img src={u} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <h1 className="min-w-0 font-display text-3xl font-bold">{c.titulo}</h1>
            <StatusBadge status={c.status} />
          </div>
          {c.premio && (
            <div className="rounded-lg border border-primary/40 bg-accent p-4">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Prêmio</p>
              <p className="mt-1 font-display text-2xl text-primary">{c.premio}</p>
            </div>
          )}
          <p className="whitespace-pre-line text-muted-foreground">{c.descricao}</p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Info k="Total de números" v={c.total_numeros.toLocaleString("pt-BR")} />
            <Info k="Disponíveis" v={livres.toLocaleString("pt-BR")} />
            {c.valor_por_numero != null && <Info k="Por número" v={formatBRL(Number(c.valor_por_numero))} />}
            {c.data_encerramento && <Info k="Encerramento" v={new Date(c.data_encerramento).toLocaleDateString("pt-BR")} />}
          </dl>
          <div className="space-y-1.5">
            <Progress value={pct} className="h-2.5" />
            <p className="text-xs text-muted-foreground">{pct}% dos números vendidos</p>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold">Escolha seus números</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <Legenda cls="border-border bg-card" t="Livre" />
          <Legenda cls="border-primary bg-primary" t="Selecionado" />
          <Legenda cls="border-primary/30 bg-primary/20" t="Reservado" />
          <Legenda cls="border-transparent bg-muted opacity-50" t="Vendido" />
        </div>
        <div className="mt-5 grid max-h-[480px] grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5 overflow-y-auto rounded-lg border p-3">
          {numeros.map((n) => {
            const on = sel.has(n.numero);
            const livre = n.status === "livre" && aberta;
            return (
              <button key={n.numero} disabled={!livre} onClick={() => toggle(n.numero)} aria-pressed={on}
                className={cn("rounded border py-1.5 text-xs tabular-nums transition-colors",
                  n.status === "vendido" && "border-transparent bg-muted text-muted-foreground line-through opacity-50",
                  n.status === "reservado" && "border-primary/30 bg-primary/20 text-primary",
                  n.status === "livre" && (on ? "border-primary bg-primary font-semibold text-primary-foreground" : "bg-card hover:border-primary"),
                  !livre && "cursor-not-allowed")}>
                {String(n.numero).padStart(String(c.total_numeros).length, "0")}
              </button>
            );
          })}
        </div>
        <div className="sticky bottom-0 mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-lg border bg-card p-4">
          <div className="min-w-0 text-sm">
            <p><span className="font-semibold text-primary">{sel.size}</span> número(s) selecionado(s)</p>
            <p className="text-xs text-muted-foreground">O valor final é calculado pelo sistema no checkout. Participações ainda não estão abertas.</p>
          </div>
          <Button disabled>Continuar</Button>
        </div>
      </section>

      {c.regulamento && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-semibold">Regulamento</h2>
          <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{c.regulamento}</p>
        </section>
      )}
    </div>
  );
}

const Info = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-md border p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>
);
const Legenda = ({ cls, t }: { cls: string; t: string }) => (
  <span className="flex items-center gap-1.5"><span className={cn("h-3.5 w-3.5 rounded border", cls)} />{t}</span>
);
