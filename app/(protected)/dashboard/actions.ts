"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { authService } from "@/lib/services/auth-service";

export async function logoutAction() {
  const supabase = await createClient();

  await authService.logout(supabase);

  redirect("/login");
}

