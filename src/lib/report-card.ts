import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { SCHOOL } from "@/lib/site";

export type ReportResult = {
  subject: string;
  marks: number;
  grade: string | null;
  remarks: string | null;
};

export type ReportCardInput = {
  studentName: string;
  studentClass: string;
  year: number;
  term: string;
  results: ReportResult[];
};

export function reportTotals(results: ReportResult[]) {
  const total = results.reduce((sum, result) => sum + Number(result.marks), 0);
  return { total, average: results.length ? total / results.length : 0 };
}

function printable(value: string) {
  return value
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "");
}

function wrap(value: string, width: number, font: PDFFont, size: number) {
  const words = printable(value).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(candidate, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

export async function buildReportCard(input: ReportCardInput) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${input.studentName} - ${input.term} ${input.year} Report Card`);
  pdf.setAuthor(SCHOOL.name);
  pdf.setSubject("Student report card");

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.035, 0.12, 0.25);
  const blue = rgb(0.76, 0.88, 0.96);
  const gold = rgb(0.94, 0.72, 0.2);
  const muted = rgb(0.35, 0.4, 0.46);
  const line = rgb(0.82, 0.85, 0.88);
  const width = 595.28;
  const height = 841.89;
  let y = 0;

  const addPage = () => {
    const page = pdf.addPage([width, height]);
    page.drawRectangle({ x: 0, y: height - 112, width, height: 112, color: navy });
    page.drawText(SCHOOL.name.toUpperCase(), { x: 40, y: height - 53, size: 22, font: bold, color: rgb(1, 1, 1) });
    page.drawText(SCHOOL.motto, { x: 40, y: height - 76, size: 11, font: bold, color: gold });
    page.drawText("STUDENT REPORT CARD", { x: 40, y: height - 96, size: 10, font: regular, color: rgb(1, 1, 1) });
    y = height - 145;
    return page;
  };

  let page = addPage();
  page.drawText("Student", { x: 40, y, size: 9, font: bold, color: muted });
  page.drawText(printable(input.studentName), { x: 105, y, size: 12, font: bold, color: navy });
  page.drawText("Class", { x: 350, y, size: 9, font: bold, color: muted });
  page.drawText(printable(input.studentClass || "-"), { x: 395, y, size: 11, font: regular, color: navy });
  y -= 24;
  page.drawText("Academic year", { x: 40, y, size: 9, font: bold, color: muted });
  page.drawText(String(input.year), { x: 125, y, size: 11, font: regular, color: navy });
  page.drawText("Term", { x: 350, y, size: 9, font: bold, color: muted });
  page.drawText(printable(input.term), { x: 395, y, size: 11, font: regular, color: navy });
  y -= 32;

  const drawTableHeader = () => {
    page.drawRectangle({ x: 40, y: y - 8, width: 515, height: 27, color: navy });
    page.drawText("SUBJECT", { x: 48, y, size: 9, font: bold, color: rgb(1, 1, 1) });
    page.drawText("MARKS", { x: 224, y, size: 9, font: bold, color: rgb(1, 1, 1) });
    page.drawText("GRADE", { x: 288, y, size: 9, font: bold, color: rgb(1, 1, 1) });
    page.drawText("REMARKS", { x: 348, y, size: 9, font: bold, color: rgb(1, 1, 1) });
    y -= 25;
  };
  drawTableHeader();

  for (const [index, result] of input.results.entries()) {
    const subjectLines = wrap(result.subject, 158, bold, 10);
    const remarkLines = wrap(result.remarks || "-", 198, regular, 10);
    const rowHeight = Math.max(subjectLines.length, remarkLines.length) * 13 + 12;
    if (y - rowHeight < 120) {
      page = addPage();
      drawTableHeader();
    }
    if (index % 2 === 1) page.drawRectangle({ x: 40, y: y - rowHeight + 16, width: 515, height: rowHeight, color: rgb(0.96, 0.98, 0.99) });
    subjectLines.forEach((text, i) => page.drawText(text, { x: 48, y: y - i * 13, size: 10, font: bold, color: navy }));
    page.drawText(String(result.marks), { x: 230, y, size: 10, font: regular, color: navy });
    page.drawText(printable(result.grade || "-"), { x: 294, y, size: 10, font: bold, color: navy });
    remarkLines.forEach((text, i) => page.drawText(text, { x: 348, y: y - i * 13, size: 10, font: regular, color: muted }));
    y -= rowHeight;
    page.drawLine({ start: { x: 40, y: y + 10 }, end: { x: 555, y: y + 10 }, thickness: 0.6, color: line });
    y -= 3;
  }

  if (y < 175) page = addPage();
  const { total, average } = reportTotals(input.results);
  y -= 12;
  page.drawRectangle({ x: 40, y: y - 58, width: 515, height: 74, color: blue });
  page.drawText("SUMMARY", { x: 54, y: y - 4, size: 10, font: bold, color: navy });
  page.drawText(`Subjects: ${input.results.length}`, { x: 54, y: y - 30, size: 11, font: regular, color: navy });
  page.drawText(`Total marks: ${total}`, { x: 225, y: y - 30, size: 11, font: bold, color: navy });
  page.drawText(`Average: ${average.toFixed(1)}%`, { x: 405, y: y - 30, size: 11, font: bold, color: navy });
  y -= 105;
  page.drawText("Class teacher: __________________________", { x: 40, y, size: 10, font: regular, color: muted });
  page.drawText("Head teacher: __________________________", { x: 330, y, size: 10, font: regular, color: muted });

  pdf.getPages().forEach((reportPage, index) => {
    reportPage.drawLine({ start: { x: 40, y: 58 }, end: { x: 555, y: 58 }, thickness: 0.6, color: line });
    reportPage.drawText(`${SCHOOL.phone}  |  ${SCHOOL.email}`, { x: 40, y: 40, size: 8, font: regular, color: muted });
    reportPage.drawText(`Page ${index + 1} of ${pdf.getPageCount()}`, { x: 485, y: 40, size: 8, font: regular, color: muted });
  });

  const bytes = await pdf.save();
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
