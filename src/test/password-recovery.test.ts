import { describe, expect, it } from "vitest";
import { isPasswordSetupLink } from "@/lib/password-recovery";

describe("Password setup authorization", () => {
  it("accepts a password recovery link", () => expect(isPasswordSetupLink("#type=recovery")).toBe(true));
  it("accepts a new administrator invitation", () => expect(isPasswordSetupLink("#type=invite")).toBe(true));
  it("rejects a normal sign-in link", () => expect(isPasswordSetupLink("#type=signup")).toBe(false));
  it("rejects a visit without a password setup link", () => expect(isPasswordSetupLink("")).toBe(false));
});