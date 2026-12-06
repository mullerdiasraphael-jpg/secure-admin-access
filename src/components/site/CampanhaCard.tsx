import { Link } from "@tanstack/react-router";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./StatusBadge";
import { formatBRL, progresso, type CampanhaComProgresso } from "@/lib/campanhas";
import logo from "@/assets/adega-boca-seca-logo.png.asset.json";

export function CampanhaCard({ c }: { c: CampanhaComProgresso }) {
  const pct = progresso(c.vendidos, c.total_numeros);
  const img = c.imagens[0];
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <div className="aspect-[4/3] bg-muted">
        {img ? (
          <img src={img} alt={c.titulo} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <img src={logo.url} alt="" loading="lazy" className="h-full w-full object-contain p-8 opacity-60" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 font-display text-xl font-semibold leading-tight">{c.titulo}</h3>
          <StatusBadge status={c.status} />
        </div>
        {c.descricao_curta && <p className="text-sm text-muted-foreground">{c.descricao_curta}</p>}
        {c.premio && (
          <p className="text-sm">
            <span className="text-muted-foreground">Prêmio: </span>
            <span className="font-medium text-primary">{c.premio}</span>
          </p>
        )}
        {c.valor_por_numero != null && (
          <p className="text-sm text-muted-foreground">Por número: <span className="text-foreground">{formatBRL(Number(c.valor_por_numero))}</span></p>
        )}
        <div className="mt-auto space-y-1.5 pt-2">
          <Progress value={pct} className="h-2" />
          <p className="text-xs text-muted-foreground">{pct}% dos números vendidos</p>
        </div>
        <Button asChild className="w-full">
          <Link to="/campanhas/$slug" params={{ slug: c.slug }}>Ver detalhes</Link>
        </Button>
      </div>
    </article>
  );
}
