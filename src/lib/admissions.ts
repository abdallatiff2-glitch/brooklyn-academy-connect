import { z } from "zod";

export const admissionSchema = z.object({
  child_name: z.string({ required_error: "Enter the child's name" }).trim().min(2, "Enter the child's name").max(120),
  date_of_birth: z.string({ required_error: "Enter the learner's date of birth" }).trim().min(1, "Enter the learner's date of birth").max(20),
  class_applying: z.string({ required_error: "Please select a class" }).trim().min(1, "Please select a class").max(60),
  parent_name: z.string({ required_error: "Enter parent/guardian name" }).trim().min(2, "Enter parent/guardian name").max(120),
  phone: z.string({ required_error: "Enter a valid phone" }).trim().min(7, "Enter a valid phone").max(20),
  email: z.string().trim().email("Invalid email").max(255).or(z.literal("")),
  previous_school: z.string().trim().max(160),
  notes: z.string().trim().max(1000),
});
export type Admission = z.infer<typeof admissionSchema>;

// Keep the original keys for existing sheet columns while supplying the
// camelCase names expected by the school's Apps Script.
export function admissionPayload(data: Admission, submittedAt: string) {
  return {
    ...data,
    childName: data.child_name,
    dateOfBirth: data.date_of_birth,
    classApplying: data.class_applying,
    guardianName: data.parent_name,
    phone: data.phone,
    email: data.email,
    previousSchool: data.previous_school,
    medicalDietaryNeeds: data.notes,
    submitted_at: submittedAt,
  };
}

export function isAdmissionSaved(response: unknown): boolean {
  if (!response || typeof response !== "object" || Array.isArray(response)) return false;
  const result = response as Record<string, unknown>;
  const status = typeof result["status"] === "string" ? result["status"].toLowerCase() : "";
  if (result["success"] === false || result["ok"] === false || /error|fail/.test(status) || result["error"]) return false;
  return result["success"] === true || result["ok"] === true || status === "success";
}
