import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { schoolUsernameSchema, usernameToEmail } from "@/lib/student-login";

const passwordSchema = z.string().min(8, "Use at least 8 characters for the password").max(72);

const createStudentAccountSchema = z.object({
  studentId: z.string().uuid(),
  username: schoolUsernameSchema,
  password: passwordSchema,
});

async function requireAdministrator(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data: isAdmin } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (!isAdmin) throw new Error("Only administrators can manage student logins.");
}

export const createStudentAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => createStudentAccountSchema.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdministrator(context);
    const { data: student, error: studentError } = await context.supabase
      .from("students")
      .select("id, full_name, student_class, profile_id")
      .eq("id", data.studentId)
      .single();
    if (studentError || !student) throw new Error("Student record not found.");
    if (student.profile_id) throw new Error("This student already has a portal login.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: usernameToEmail(data.username),
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: student.full_name, student_class: student.student_class, username: data.username },
    });
    if (createError || !created.user) {
      const duplicate = createError?.message.toLowerCase().includes("already");
      throw new Error(duplicate
        ? "That school username is already in use. Choose a different username."
        : "The portal account could not be created. Check the username and password, then try again.");
    }

    const userId = created.user.id;
    try {
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .update({ full_name: student.full_name, student_class: student.student_class, username: data.username, email: null })
        .eq("id", userId);
      if (profileError) throw profileError;

      const { error: roleError } = await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: userId, role: "student" }, { onConflict: "user_id,role", ignoreDuplicates: true });
      if (roleError) throw roleError;

      const { data: linked, error: linkError } = await supabaseAdmin
        .from("students")
        .update({ profile_id: userId })
        .eq("id", student.id)
        .is("profile_id", null)
        .select("id")
        .maybeSingle();
      if (linkError) throw linkError;
      if (!linked) throw new Error("This student was linked to another account. Please reload and try again.");

      return { username: data.username, studentId: student.id };
    } catch (error) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      throw new Error(error instanceof Error ? error.message : "The student login could not be linked. Please try again.");
    }
  });

export const resetStudentPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ studentId: z.string().uuid(), password: passwordSchema }).parse(input))
  .handler(async ({ data, context }) => {
    await requireAdministrator(context);
    const { data: student, error } = await context.supabase
      .from("students")
      .select("profile_id")
      .eq("id", data.studentId)
      .single();
    if (error || !student?.profile_id) throw new Error("This student does not have a portal login.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: resetError } = await supabaseAdmin.auth.admin.updateUserById(student.profile_id, { password: data.password });
    if (resetError) throw new Error("The password could not be reset. Please try again.");
    return { studentId: data.studentId };
  });
