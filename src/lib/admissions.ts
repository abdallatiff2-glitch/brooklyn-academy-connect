import { z } from "zod";

export const admissionSchema = z.object({
  child_name: z.string().trim().min(2, "Enter the child's name").max(120),
  date_of_birth: z.string().max(20).optional().default(""),
  class_applying: z.string().min(1, "Choose a class").max(60),
  parent_name: z.string().trim().min(2, "Enter parent/guardian name").max(120),
  phone: z.string().trim().min(7, "Enter a valid phone").max(20),
  email: z.string().trim().email("Invalid email").max(255).or(z.literal("")),
  previous_school: z.string().trim().max(160),
  notes: z.string().trim().max(1000),
});
export type Admission = z.infer<typeof admissionSchema>;
