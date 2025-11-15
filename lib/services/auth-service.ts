import type { SupabaseClient } from "@supabase/supabase-js";
import type { User, Organisation } from "@/lib/types/database.types";
import type { ServiceResult } from "@/lib/types/service-result";
import { z } from "zod";
import { auditService } from "./audit-service";

// Zod validation schemas
export const emailSchema = z.string().email("Invalid email format");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters");

export const fullNameSchema = z
  .string()
  .min(1, "Full name is required")
  .max(255, "Full name is too long");

export const organisationNameSchema = z
  .string()
  .min(1, "Organisation name is required")
  .max(255, "Organisation name is too long");

export const registerInputSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  fullName: fullNameSchema,
  organisationName: organisationNameSchema,
});

export const loginInputSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

type RegisterInput = z.infer<typeof registerInputSchema>;

type RegisterResult = {
  user: User;
  organisation: Organisation;
};

export const authService = {
  async register(
    input: RegisterInput,
    supabase: SupabaseClient
  ): Promise<ServiceResult<RegisterResult>> {
    try {
      // Validate input
      const validationResult = registerInputSchema.safeParse(input);
      if (!validationResult.success) {
        return {
          success: false,
          error:
            validationResult.error.issues[0]?.message || "Validation failed",
        };
      }

      const validatedInput = validationResult.data;

      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: validatedInput.email,
        password: validatedInput.password,
      });

      if (authError) {
        return { success: false, error: authError.message };
      }

      if (!authData.user) {
        return { success: false, error: "Failed to create user" };
      }

      // 2. Create organisation
      const { data: organisation, error: orgError } = await supabase
        .from("organisations")
        .insert({ name: validatedInput.organisationName })
        .select()
        .single();

      if (orgError) {
        // Rollback: delete auth user if organisation creation fails
        await supabase.auth.admin.deleteUser(authData.user.id);
        return { success: false, error: orgError.message };
      }

      // 3. Create user record with admin role
      const { data: user, error: userError } = await supabase
        .from("users")
        .insert({
          id: authData.user.id,
          email: validatedInput.email,
          full_name: validatedInput.fullName,
          organisation_id: organisation.id,
          role: "admin",
        })
        .select()
        .single();

      if (userError) {
        // Rollback: delete organisation and auth user
        await supabase.from("organisations").delete().eq("id", organisation.id);
        await supabase.auth.admin.deleteUser(authData.user.id);
        return { success: false, error: userError.message };
      }

      // 4. Create audit log entry
      await auditService.log(
        "user_registered",
        user.id,
        organisation.id,
        {
          email: validatedInput.email,
          organisation_name: validatedInput.organisationName,
        },
        supabase
      );

      return {
        success: true,
        data: { user, organisation },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },

  async login(
    email: string,
    password: string,
    supabase: SupabaseClient
  ): Promise<ServiceResult<User>> {
    try {
      // Validate input
      const validationResult = loginInputSchema.safeParse({ email, password });
      if (!validationResult.success) {
        return {
          success: false,
          error:
            validationResult.error.issues[0]?.message || "Validation failed",
        };
      }

      // 1. Authenticate with Supabase Auth
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: validationResult.data.email,
          password: validationResult.data.password,
        });

      if (authError) {
        return { success: false, error: authError.message };
      }

      if (!authData.user) {
        return { success: false, error: "Authentication failed" };
      }

      // 2. Fetch user record with organisation data
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("id", authData.user.id)
        .single();

      if (userError) {
        return { success: false, error: userError.message };
      }

      // 3. Create audit log entry
      await auditService.log(
        "user_logged_in",
        user.id,
        user.organisation_id,
        { email },
        supabase
      );

      return { success: true, data: user };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },

  async logout(supabase: SupabaseClient): Promise<ServiceResult<void>> {
    try {
      // 1. Get current user for audit log
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (authUser) {
        // Fetch user record to get organisation_id
        const { data: user } = await supabase
          .from("users")
          .select("organisation_id")
          .eq("id", authUser.id)
          .single();

        // 2. Sign out
        const { error: signOutError } = await supabase.auth.signOut();

        if (signOutError) {
          return { success: false, error: signOutError.message };
        }

        // 3. Create audit log entry (if user exists)
        if (user) {
          await auditService.log(
            "user_logged_out",
            authUser.id,
            user.organisation_id,
            null,
            supabase
          );
        }
      } else {
        // No user session, just sign out
        await supabase.auth.signOut();
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },

  async getCurrentUser(
    supabase: SupabaseClient
  ): Promise<ServiceResult<User & { organisation: Organisation }>> {
    try {
      // 1. Get current authenticated user
      const {
        data: { user: authUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !authUser) {
        return { success: false, error: "Not authenticated" };
      }

      // 2. Fetch user record with organisation data
      const { data: user, error: userError } = await supabase
        .from("users")
        .select(
          `
          *,
          organisation:organisations(*)
        `
        )
        .eq("id", authUser.id)
        .single();

      if (userError) {
        return { success: false, error: userError.message };
      }

      // Type assertion needed because Supabase returns nested organisation
      const organisation = (user as unknown as { organisation: Organisation })
        .organisation;

      return {
        success: true,
        data: { ...user, organisation },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
};
