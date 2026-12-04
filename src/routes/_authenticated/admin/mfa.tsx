import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/admin/mfa")({
  head: () => ({ meta: [{ title: "Verificação em dois fatores" }, { name: "robots", content: "noindex" }] }),
  component: Mfa,
});

function Mfa() {
  const navigate = useNavigate();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.mfa.listFactors();
      const verified = data?.totp.find((f) => f.status === "verified");
      if (verified) return setFactorId(verified.id);
      const all = (data?.all ?? []).filter((f) => f.factor_type === "totp" && f.status !== "verified");
      for (const f of all) await supabase.auth.mfa.unenroll({ factorId: f.id });
      const { data: enrolled, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Painel" });
      if (error || !enrolled) return setMsg("Não foi possível iniciar a configuração do autenticador.");
      setFactorId(enrolled.id);
      setQr(enrolled.totp.qr_code);
      setSecret(enrolled.totp.secret);
    })();
  }, []);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId || !/^\d{6}$/.test(code)) return setMsg("Digite o código de 6 dígitos.");
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (error) return setMsg("Código incorreto. Tente novamente.");
    navigate({ to: "/admin/dashboard", replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={onVerify} className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6">
        <h1 className="text-xl font-semibold">Verificação em dois fatores</h1>
        {qr ? (
          <>
            <p className="text-sm text-muted-foreground">Escaneie com seu app autenticador (Google Authenticator, Authy…).</p>
            <img src={qr} alt="QR code do autenticador" className="mx-auto h-48 w-48 rounded bg-card" />
            {secret && <p className="break-all text-center font-mono text-xs text-muted-foreground">{secret}</p>}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Digite o código do seu app autenticador.</p>
        )}
        <div className="space-y-2">
          <Label htmlFor="code">Código</Label>
          <Input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
        </div>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" className="w-full" disabled={!factorId}>Verificar</Button>
      </form>
    </main>
  );
}
