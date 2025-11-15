"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { authService } from "@/lib/services/auth-service";

export async function loginAction(
  prevState: { success: boolean; error?: string } | null,
  formData: FormData
) {
  const supabase = await createClient();

  const result = await authService.login(
    formData.get("email") as string,
    formData.get("password") as string,
    supabase
  );

  if (!result.success) {
    return { success: false, error: result.error };
  }

  redirect("/dashboard");
}

