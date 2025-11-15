"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { authService } from "@/lib/services/auth-service";

export async function registerAction(
  prevState: { success: boolean; error?: string } | null,
  formData: FormData
) {
  const supabase = await createClient();

  const result = await authService.register(
    {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      fullName: formData.get("fullName") as string,
      organisationName: formData.get("organisationName") as string,
    },
    supabase
  );

  if (!result.success) {
    return { success: false, error: result.error };
  }

  // Auto-login after successful registration
  redirect("/dashboard");
}

