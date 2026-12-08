import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { requestOwnerAccess } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logo from "@/assets/adega-boca-seca-logo.png.asset.json";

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
  const [sent, setSent] = useState<"ok" | "error" | null>(null);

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
    setMsg(null);
    setSent(null);
    try {
      await requestAccess();
      setSent("ok");
    } catch (err) {
      console.error("[admin] first access request failed", err);
      setSent("error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6">
        <img src={logo.url} alt="Adega Boca Seca" className="mx-auto h-20 w-auto" />
        <h1 className="text-center text-xl font-semibold">Acesso administrativo</h1>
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
          {busy ? "Enviando…" : "Primeiro acesso / esqueci a senha"}
        </Button>
        {sent === "ok" && (
          <p role="status" className="rounded-md border border-primary/50 bg-primary/10 p-3 text-sm text-foreground">
            Pedido enviado. O link para definir a senha vai para o e-mail autorizado do proprietário. Verifique a caixa de entrada e o spam.
          </p>
        )}
        {sent === "error" && (
          <p role="alert" className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-foreground">
            Não foi possível enviar agora. Tente novamente em alguns minutos.
          </p>
        )}
        <details className="rounded-md border p-3 text-xs text-muted-foreground">
          <summary className="cursor-pointer font-medium text-foreground">Ainda não tem conta? Configuração do proprietário</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-4">
            <li>Clique em "Primeiro acesso / esqueci a senha".</li>
            <li>Abra o convite enviado ao e-mail autorizado do proprietário.</li>
            <li>Defina sua senha (mínimo de 12 caracteres).</li>
            <li>Configure o app autenticador lendo o QR code.</li>
            <li>Depois disso, entre aqui com e-mail, senha e código.</li>
          </ol>
          <p className="mt-2">Não existe cadastro público. Outros e-mails não recebem acesso.</p>
        </details>
      </form>
    </main>
  );
}
