import { z } from "zod";

export const schoolUsernameSchema = z.string()
  .trim()
  .toLowerCase()
  .min(3, "Use at least 3 characters for the username")
  .max(32, "Use no more than 32 characters for the username")
  .regex(/^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])$/, "Use letters, numbers, dots, hyphens or underscores only");

// Student usernames map to deterministic internal addresses. These are never
// presented as contact emails and cannot receive password-recovery messages.
export function usernameToEmail(username: string) {
  return `${schoolUsernameSchema.parse(username)}@students.brooklynacademy.local`;
}
