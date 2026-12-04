import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  head: () => ({ meta: [{ title: "Painel administrativo" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async () => {
    const { access } = await getAdminSession();
    if (access === "mfa_required") throw redirect({ to: "/admin/mfa" });
    if (access !== "ok") {
      await supabase.auth.signOut();
      throw redirect({ to: "/admin/login" });
    }
  },
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/admin/login", replace: true });
  }
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Painel administrativo</h1>
        <Button variant="outline" onClick={signOut}>Sair</Button>
      </div>
      <p className="mt-4 text-muted-foreground">Acesso verificado: proprietário com dois fatores.</p>
    </main>
  );
}
