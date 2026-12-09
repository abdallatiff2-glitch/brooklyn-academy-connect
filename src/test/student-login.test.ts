import { describe, expect, it } from "vitest";
import { schoolUsernameSchema, usernameToEmail } from "@/lib/student-login";

describe("school usernames", () => {
  it("normalizes a username for sign-in", () => {
    expect(usernameToEmail(" Jane.Nakato ")).toBe("jane.nakato@students.brooklynacademy.local");
  });

  it("rejects usernames with spaces or fewer than three characters", () => {
    expect(schoolUsernameSchema.safeParse("jane nakato").success).toBe(false);
    expect(schoolUsernameSchema.safeParse("jn").success).toBe(false);
  });
});
