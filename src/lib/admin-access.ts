// Pure rule shared by server checks and tests: one owner, verified role, TOTP session.
export type AdminAccess = "ok" | "mfa_required" | "forbidden";

export function evaluateAdminAccess(input: {
  email: string | null | undefined;
  adminEmail: string | null | undefined;
  hasAdminRole: boolean;
  aal: string | null | undefined;
}): AdminAccess {
  const email = input.email?.trim().toLowerCase();
  const allowed = input.adminEmail?.trim().toLowerCase();
  if (!allowed || !email || email !== allowed || !input.hasAdminRole) return "forbidden";
  if (input.aal !== "aal2") return "mfa_required";
  return "ok";
}
