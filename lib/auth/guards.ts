import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { authService } from "@/lib/services/auth-service";

export async function requireAuth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  const supabase = await createClient();

  const result = await authService.getCurrentUser(supabase);

  if (!result.success || !result.data) {
    redirect("/login");
  }

  if (result.data.role !== "admin") {
    redirect("/dashboard");
  }

  return result.data;
}

