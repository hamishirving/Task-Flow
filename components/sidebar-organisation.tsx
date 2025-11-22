import { createClient } from "@/lib/supabase/server";
import { authService } from "@/lib/services/auth-service";
import { SidebarOrganisationMenu } from "./sidebar-organisation-menu";

export async function SidebarOrganisation() {
  const supabase = await createClient();
  const result = await authService.getCurrentUser(supabase);

  if (!result.success || !result.data) {
    return null;
  }

  const organisation = result.data.organisation;

  return <SidebarOrganisationMenu organisation={{ name: organisation.name }} />;
}

