import { describe, expect, it } from "vitest";
import { evaluateAdminAccess } from "@/lib/admin-access";

const owner = "williamgpjunior@gmail.com";

describe("evaluateAdminAccess", () => {
  it("allows only the configured owner with admin role and TOTP", () => {
    expect(evaluateAdminAccess({ email: owner, adminEmail: owner, hasAdminRole: true, aal: "aal2" })).toBe("ok");
  });
  it("rejects any other email even with an admin role", () => {
    expect(evaluateAdminAccess({ email: "outro@x.com", adminEmail: owner, hasAdminRole: true, aal: "aal2" })).toBe("forbidden");
  });
  it("requires TOTP for the owner", () => {
    expect(evaluateAdminAccess({ email: owner, adminEmail: owner, hasAdminRole: true, aal: "aal1" })).toBe("mfa_required");
  });
  it("rejects when ADMIN_EMAIL is not configured", () => {
    expect(evaluateAdminAccess({ email: owner, adminEmail: undefined, hasAdminRole: true, aal: "aal2" })).toBe("forbidden");
  });
});
