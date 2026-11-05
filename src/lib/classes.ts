// The school's official class names, in order. Used by the application form and
// the student portal sign-up so the two always offer the same list.
export const CLASSES = [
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
] as const;

export type ClassName = (typeof CLASSES)[number];

export const PRE_PRIMARY_CLASSES: ClassName[] = ["KGI Dewey", "KGII Plato", "KGIII Aristotle"];
export const PRIMARY_CLASSES: ClassName[] = ["GI Socrates", "GII Hobbes", "G3", "G4", "G5", "G6", "G7"];
