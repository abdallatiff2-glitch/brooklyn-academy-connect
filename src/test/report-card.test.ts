import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { buildReportCard, reportTotals } from "@/lib/report-card";

const results = [
  { subject: "Mathematics", marks: 80, grade: "D1", remarks: "Excellent work" },
  { subject: "English", marks: 60, grade: "C4", remarks: "Good progress" },
];

describe("student report cards", () => {
  it("adds all subject marks and calculates their average", () => {
    expect(reportTotals(results)).toEqual({ total: 140, average: 70 });
  });

  it("creates a readable one-page PDF for a term report", async () => {
    const blob = await buildReportCard({
      studentName: "Test Student",
      studentClass: "G3",
      year: 2026,
      term: "Term 1",
      results,
    });
    expect(blob.type).toBe("application/pdf");
    const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(1);
  });
});
