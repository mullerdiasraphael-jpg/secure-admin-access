import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/definir-senha")({
  head: () => ({ meta: [{ title: "Definir senha" }, { name: "robots", content: "noindex" }] }),
  component: SetPassword,
});

const schema = z
  .object({ password: z.string().min(12, "Use pelo menos 12 caracteres").max(200), confirm: z.string() })
  .refine((d) => d.password === d.confirm, { message: "As senhas não coincidem" });

type LinkSession = "checking" | "ready" | "invalid";

function SetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [linkSession, setLinkSession] = useState<LinkSession>("checking");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function restoreInviteSession() {
      // Take a private copy before Supabase removes credentials from the URL.
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const query = new URLSearchParams(window.location.search);
      if (hash.get("error") || query.get("error")) {
        if (active) {
          setLinkSession("invalid");
          setMsg("Este link não abriu uma sessão válida. Solicite um novo na tela de acesso.");
        }
        return;
      }

      // Creating the client and awaiting getSession processes access_token in the hash.
      let { data } = await supabase.auth.getSession();
      let session = data.session;

      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      if (accessToken && refreshToken && session?.access_token !== accessToken) {
        const restored = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        session = restored.data.session;
      }

      const tokenHash = query.get("token_hash") ?? hash.get("token_hash");
      const tokenType = query.get("type") ?? hash.get("type");
      if (!session && tokenHash && (tokenType === "invite" || tokenType === "recovery")) {
        const verified = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tokenType });
        session = verified.data.session;
      }

      if (!session) session = (await supabase.auth.getSession()).data.session;
      if (!active) return;
      if (!session) {
        setLinkSession("invalid");
        setMsg("Este link não abriu uma sessão válida. Solicite um novo na tela de acesso.");
        return;
      }

      // Do not leave one-time credentials in browser history or copied URLs.
      window.history.replaceState(null, "", window.location.pathname);
      setLinkSession("ready");
      setMsg(null);
    }

    void restoreInviteSession().catch(() => {
      if (!active) return;
      setLinkSession("invalid");
      setMsg("Não foi possível validar o link. Solicite um novo na tela de acesso.");
    });
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (linkSession !== "ready" || saving) return;
    const parsed = schema.safeParse({ password, confirm });
    if (!parsed.success) return setMsg(parsed.error.issues[0]?.message ?? "Senha inválida");
    setSaving(true);
    setMsg(null);

    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      setSaving(false);
      setLinkSession("invalid");
      setMsg("A sessão do convite não está mais válida. Solicite um novo na tela de acesso.");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    setSaving(false);
    if (error) {
      console.error("[admin] password update failed", { code: error.code, status: error.status });
      if (error.code === "weak_password") {
        setMsg("A senha não foi aceita. Escolha uma senha mais segura, com pelo menos 12 caracteres.");
      } else if (error.status === 401 || error.status === 403) {
        setLinkSession("invalid");
        setMsg("A sessão do convite não está mais válida. Solicite um novo na tela de acesso.");
      } else {
        setMsg("Não foi possível salvar a senha. Tente novamente sem fechar esta página.");
      }
      return;
    }
    navigate({ to: "/admin/mfa", replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6">
        <h1 className="text-xl font-semibold">Definir sua senha</h1>
        {linkSession === "checking" && <p className="text-sm text-muted-foreground">Validando o link de acesso…</p>}
        <div className="space-y-2">
          <Label htmlFor="pw">Nova senha</Label>
          <Input id="pw" type="password" autoComplete="new-password" disabled={linkSession !== "ready"} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw2">Repita a senha</Label>
          <Input id="pw2" type="password" autoComplete="new-password" disabled={linkSession !== "ready"} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {msg && <p role="alert" className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" className="w-full" disabled={linkSession !== "ready" || saving}>
          {linkSession === "checking" ? "Validando link…" : saving ? "Salvando…" : "Salvar senha"}
        </Button>
        {linkSession === "invalid" && (
          <Link to="/admin/login" className="block text-center text-sm text-primary underline underline-offset-4">
            Voltar para a tela de acesso
          </Link>
        )}
      </form>
    </main>
  );
}
