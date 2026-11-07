import { describe, expect, it } from "vitest";
import { feeBalance, canChangeAdministrator, paymentSchema, expenseSchema } from "@/lib/finance";

describe("Fees and administration", () => {
  it("subtracts every fee payment from fees due", () => {
    expect(feeBalance(900000, [{ amount: 300000 }, { amount: 200000 }])).toEqual({ paid: 500000, balance: 400000, credit: 0 });
  });
  it("keeps overpayments as credit rather than negative balances", () => {
    expect(feeBalance(900000, [{ amount: 950000 }])).toEqual({ paid: 950000, balance: 0, credit: 50000 });
  });
  it("only allows the main administrator to add administrators", () => {
    expect(canChangeAdministrator(false, "student", "admin")).toBe(false);
    expect(canChangeAdministrator(true, "student", "admin")).toBe(true);
    expect(canChangeAdministrator(false, "admin", "staff")).toBe(false);
    expect(canChangeAdministrator(false, "student", "staff")).toBe(true);
  });
  it("rejects nonpositive payments and expenses", () => {
    expect(paymentSchema.safeParse({ amount: 0, paid_on: "2026-11-07", method: "Cash", reference: "", notes: "" }).success).toBe(false);
    expect(expenseSchema.safeParse({ amount: -10, spent_on: "2026-11-07", category: "Other", description: "Supplies", payee: "", reference: "", notes: "" }).success).toBe(false);
  });
});