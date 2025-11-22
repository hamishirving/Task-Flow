import { createClient } from "@/lib/supabase/server";
import { authService } from "@/lib/services/auth-service";
import { SidebarUserMenu } from "./sidebar-user-menu";

export async function SidebarUser() {
  const supabase = await createClient();
  const result = await authService.getCurrentUser(supabase);

  if (!result.success || !result.data) {
    return null;
  }

  const user = result.data;
  const organisation = user.organisation;

  return (
    <SidebarUserMenu
      user={{
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      }}
      organisation={{ name: organisation.name }}
    />
  );
}

