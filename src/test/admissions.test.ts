import { describe, expect, it } from "vitest";
import { admissionPayload, admissionSchema, isAdmissionSaved } from "@/lib/admissions";

const admission = admissionSchema.parse({
  child_name: "Integration Test Pupil",
  date_of_birth: "2019-03-14",
  class_applying: "GI Socrates",
  parent_name: "Integration Test Guardian",
  phone: "+256700000000",
  email: "admissions-test@example.com",
  previous_school: "Test Nursery",
  notes: "Test application — please delete this row.",
});

describe("Google Sheets admissions", () => {
  it.each(["child_name", "date_of_birth", "class_applying", "parent_name", "phone"])("requires %s before sending an application", (key) => {
    expect(admissionSchema.safeParse({ ...admission, [key]: "" }).success).toBe(false);
    const missing: Record<string, unknown> = { ...admission };
    delete missing[key];
    expect(admissionSchema.safeParse(missing).success).toBe(false);
  });

  it("accepts an application with optional fields left blank", () => {
    expect(admissionSchema.safeParse({ ...admission, email: "", previous_school: "", notes: "" }).success).toBe(true);
  });

  it.each([
    ["childName", "Integration Test Pupil"],
    ["dateOfBirth", "2019-03-14"],
    ["classApplying", "GI Socrates"],
    ["guardianName", "Integration Test Guardian"],
    ["phone", "+256700000000"],
    ["email", "admissions-test@example.com"],
    ["previousSchool", "Test Nursery"],
    ["medicalDietaryNeeds", "Test application — please delete this row."],
  ])("sends the %s answer", (key, value) => {
    const payload: Record<string, unknown> = admissionPayload(admission, "2026-12-11T04:33:00Z");
    expect(payload[key]).toBe(value);
  });

  it("preserves all original answers for existing columns", () => {
    expect(admissionPayload(admission, "2026-12-11T04:33:00Z")).toMatchObject(admission);
  });

  it("requires explicit server confirmation before showing success", () => {
    expect(isAdmissionSaved({ success: true })).toBe(true);
    expect(isAdmissionSaved({ status: "success" })).toBe(true);
    expect(isAdmissionSaved({ ok: true })).toBe(true);
    expect(isAdmissionSaved({ message: "Received" })).toBe(false);
    expect(isAdmissionSaved(null)).toBe(false);
    expect(isAdmissionSaved({ success: true, status: "error" })).toBe(false);
    expect(isAdmissionSaved({ success: false })).toBe(false);
  });
});