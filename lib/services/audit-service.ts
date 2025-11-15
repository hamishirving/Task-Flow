import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuditLog } from "@/lib/types/database.types";
import type { ServiceResult } from "@/lib/types/service-result";

export const auditService = {
  async log(
    action: string,
    userId: string | null,
    organisationId: string,
    metadata: Record<string, unknown> | null,
    supabase: SupabaseClient
  ): Promise<ServiceResult<AuditLog>> {
    try {
      const { data, error } = await supabase
        .from("audit_logs")
        .insert({
          action,
          user_id: userId,
          organisation_id: organisationId,
          metadata,
        })
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
};

