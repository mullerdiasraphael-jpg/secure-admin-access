import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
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

function SetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ password, confirm });
    if (!parsed.success) return setMsg(parsed.error.issues[0]?.message ?? "Senha inválida");
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return setMsg("Link inválido ou expirado. Solicite um novo na tela de acesso.");
    navigate({ to: "/admin/mfa", replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6">
        <h1 className="text-xl font-semibold">Definir sua senha</h1>
        <div className="space-y-2">
          <Label htmlFor="pw">Nova senha</Label>
          <Input id="pw" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw2">Repita a senha</Label>
          <Input id="pw2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" className="w-full">Salvar senha</Button>
      </form>
    </main>
  );
}
