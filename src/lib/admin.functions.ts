import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getAdminAccess } from "./admin.server";

export const getAdminSession = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => ({ access: await getAdminAccess(context) }));

/**
 * Sends the owner (ADMIN_EMAIL only, never a caller-supplied address) an invite
 * on first use, or a password-reset link afterwards. Always returns the same reply.
 */
export const requestOwnerAccess = createServerFn({ method: "POST" }).handler(async () => {
  const adminEmail = process.env["ADMIN_EMAIL"];
  if (!adminEmail) return { ok: true };
  const origin = getRequest()?.headers.get("origin");
  const redirectTo = origin && /^https?:\/\//.test(origin) ? `${origin}/admin/definir-senha` : undefined;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const invite = await supabaseAdmin.auth.admin.inviteUserByEmail(adminEmail, redirectTo ? { redirectTo } : {});
  if (invite.error) {
    const reset = await supabaseAdmin.auth.resetPasswordForEmail(adminEmail, redirectTo ? { redirectTo } : {});
    if (reset.error) console.error("[admin] access email failed", reset.error.message);
  }
  return { ok: true };
});
