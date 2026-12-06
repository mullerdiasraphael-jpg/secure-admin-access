import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Campanha = Tables<"campanhas">;
export type NumeroStatus = "livre" | "reservado" | "vendido";
export type CampanhaComProgresso = Campanha & { vendidos: number };

export function progresso(vendidos: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((vendidos / total) * 100));
}

export const formatBRL = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

async function contarVendidos(ids: string[]) {
  const map = new Map<string, number>();
  await Promise.all(
    ids.map(async (id) => {
      const { count } = await supabase.from("numeros").select("id", { count: "exact", head: true }).eq("campanha_id", id).eq("status", "vendido");
      map.set(id, count ?? 0);
    }),
  );
  return map;
}

export const campanhasQuery = () =>
  queryOptions({
    queryKey: ["campanhas"],
    queryFn: async (): Promise<CampanhaComProgresso[]> => {
      const { data, error } = await supabase.from("campanhas").select("*").order("criado_em", { ascending: false });
      if (error) throw new Error("Não foi possível carregar as campanhas");
      const vendidos = await contarVendidos(data.map((c) => c.id));
      return data.map((c) => ({ ...c, vendidos: vendidos.get(c.id) ?? 0 }));
    },
  });

export const campanhaQuery = (slug: string) =>
  queryOptions({
    queryKey: ["campanha", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("campanhas").select("*").eq("slug", slug).maybeSingle();
      if (error) throw new Error("Não foi possível carregar a campanha");
      if (!data) return null;
      const all: { numero: number; status: NumeroStatus }[] = [];
      for (let from = 0; from < data.total_numeros; from += 1000) {
        const { data: rows, error: e } = await supabase.from("numeros").select("numero,status").eq("campanha_id", data.id).order("numero").range(from, from + 999);
        if (e) throw new Error("Não foi possível carregar os números");
        all.push(...rows);
      }
      return { campanha: data, numeros: all };
    },
  });
