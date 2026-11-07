import { z } from "zod";

const money = z.coerce.number().finite().int("Enter whole UGX amounts");
export const feeSchema = z.object({
  student_name: z.string().trim().min(2).max(120),
  student_class: z.string().min(1),
  year: z.coerce.number().int().min(2000).max(2100),
  term: z.enum(["Term 1", "Term 2", "Term 3"]),
  amount_due: money.min(0),
  notes: z.string().trim().max(500),
});
export const paymentSchema = z.object({
  amount: money.positive("Payment must be greater than zero"),
  paid_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  method: z.enum(["Cash", "Mobile money", "Bank transfer", "Cheque"]),
  reference: z.string().trim().max(120),
  notes: z.string().trim().max(500),
});
export const expenseSchema = z.object({
  description: z.string().trim().min(2).max(200),
  category: z.string().min(1),
  amount: money.positive("Expense must be greater than zero"),
  spent_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  payee: z.string().trim().max(120),
  reference: z.string().trim().max(120),
  notes: z.string().trim().max(500),
});
export function feeBalance(due: number, payments: { amount: number }[]) {
  const paid = payments.reduce((sum, item) => sum + Number(item.amount), 0);
  return { paid, balance: Math.max(0, due - paid), credit: Math.max(0, paid - due) };
}
export function canChangeAdministrator(isMain: boolean, currentRole: string, nextRole: string) {
  return isMain || (currentRole !== "admin" && nextRole !== "admin");
}
export const ugx = (amount: number) => `UGX ${new Intl.NumberFormat("en-UG").format(amount)}`;
export function localDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}