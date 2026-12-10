import { createServerFn } from "@tanstack/react-start";
import { admissionSchema } from "@/lib/admissions";

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwwM2pRQ81cJFXCW99umNofia4J3pzqOgRHZgOikJnK3SWVhZO3FIrKivepGpDYS_kV/exec";

export const submitAdmission = createServerFn({ method: "POST" })
  .inputValidator((input) => admissionSchema.parse(input))
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, submitted_at: new Date().toISOString() }),
        redirect: "follow",
      });
      const text = await res.text();
      if (!res.ok) {
        console.error(`Apps Script responded ${res.status}`);
        return { ok: false, error: "Could not submit. Please try again or WhatsApp us." };
      }
      // Accept JSON like {"status":"success"} / {"success":true}; reject explicit errors.
      try {
        const json = JSON.parse(text) as Record<string, unknown>;
        const failed = json["success"] === false || json["ok"] === false ||
          (typeof json["status"] === "string" && /error|fail/i.test(json["status"])) || "error" in json;
        if (failed) {
          console.error("Apps Script reported a failure");
          return { ok: false, error: "Could not submit. Please try again or WhatsApp us." };
        }
      } catch {
        // Non-JSON (e.g. a Google sign-in or error page) is not a confirmed save.
        console.error("Apps Script did not return JSON");
        return { ok: false, error: "Could not submit. Please try again or WhatsApp us." };
      }
      return { ok: true };
    } catch (err) {
      console.error("Apps Script request failed", err instanceof Error ? err.message : err);
      return { ok: false, error: "Could not reach the admissions office. Please try again or WhatsApp us." };
    }
  });
