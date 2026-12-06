import { cn } from "@/lib/utils";

const labels = { ativa: "Ativa", pausada: "Pausada", encerrada: "Encerrada", rascunho: "Rascunho" } as const;

export function StatusBadge({ status }: { status: keyof typeof labels }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        status === "ativa" && "border-success/40 bg-success/15 text-success",
        status === "pausada" && "border-primary/40 bg-primary/10 text-primary",
        (status === "encerrada" || status === "rascunho") && "border-border bg-muted text-muted-foreground",
      )}
    >
      {labels[status]}
    </span>
  );
}
