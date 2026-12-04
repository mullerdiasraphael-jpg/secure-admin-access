import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { requestOwnerAccess } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Acesso administrativo" }, { name: "robots", content: "noindex" }] }),
  component: AdminLogin,
});

const schema = z.object({
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(1, "Informe a senha").max(200),
});

function AdminLogin() {
  const navigate = useNavigate();
  const requestAccess = useServerFn(requestOwnerAccess);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) return setMsg(parsed.error.issues[0]?.message ?? "Dados inválidos");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setBusy(false);
    if (error) return setMsg("E-mail ou senha incorretos.");
    navigate({ to: "/admin/mfa", replace: true });
  }

  async function onFirstAccess() {
    setBusy(true);
    await requestAccess();
    setBusy(false);
    setMsg("Se este painel tiver um proprietário cadastrado, um link para definir a senha foi enviado ao e-mail dele.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6">
        <h1 className="text-xl font-semibold">Acesso administrativo</h1>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" className="w-full" disabled={busy}>Entrar</Button>
        <Button type="button" variant="ghost" className="w-full" disabled={busy} onClick={onFirstAccess}>
          Primeiro acesso / esqueci a senha
        </Button>
      </form>
    </main>
  );
}
