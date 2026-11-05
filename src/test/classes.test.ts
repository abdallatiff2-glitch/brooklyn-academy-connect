import { describe, expect, it } from "vitest";

import { CLASSES, PRE_PRIMARY_CLASSES, PRIMARY_CLASSES } from "@/lib/classes";

describe("Class names", () => {
  it("offers exactly the school's classes, in order", () => {
    expect([...CLASSES]).toEqual([
      "KGI Dewey",
      "KGII Plato",
      "KGIII Aristotle",
      "GI Socrates",
      "GII Hobbes",
      "G3",
      "G4",
      "G5",
      "G6",
      "G7",
    ]);
  });

  it("splits pre-primary and primary without overlap", () => {
    expect([...PRE_PRIMARY_CLASSES, ...PRIMARY_CLASSES]).toEqual([...CLASSES]);
    expect(PRE_PRIMARY_CLASSES).toEqual(["KGI Dewey", "KGII Plato", "KGIII Aristotle"]);
    expect(PRIMARY_CLASSES.at(-1)).toBe("G7");
  });

  it("no longer lists the old Baby/Middle/Top or P1-P7 names", () => {
    const flat = CLASSES.join(" ");
    for (const old of ["Baby", "Middle Class", "Top Class", "P1", "P2", "P3", "P4", "P5", "P6", "P7"]) {
      expect(flat).not.toContain(old);
    }
  });
});
