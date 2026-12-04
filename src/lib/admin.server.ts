import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { evaluateAdminAccess, type AdminAccess } from "./admin-access";

type AuthCtx = {
  supabase: SupabaseClient<Database>;
  userId: string;
  claims: Record<string, unknown>;
};

export async function getAdminAccess(ctx: AuthCtx): Promise<AdminAccess> {
  const { data, error } = await ctx.supabase.rpc("has_role", {
    _user_id: ctx.userId,
    _role: "admin",
  });
  if (error) {
    console.error("[admin] role check failed", error.message);
    return "forbidden";
  }
  return evaluateAdminAccess({
    email: typeof ctx.claims["email"] === "string" ? (ctx.claims["email"] as string) : null,
    adminEmail: process.env["ADMIN_EMAIL"],
    hasAdminRole: data === true,
    aal: typeof ctx.claims["aal"] === "string" ? (ctx.claims["aal"] as string) : null,
  });
}

/** Call at the start of every admin server function handler. */
export async function assertAdmin(ctx: AuthCtx): Promise<void> {
  const access = await getAdminAccess(ctx);
  if (access !== "ok") {
    throw new Error(access === "mfa_required" ? "Forbidden: TOTP required" : "Forbidden");
  }
}
