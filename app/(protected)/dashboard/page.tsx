import { requireAuth } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { authService } from "@/lib/services/auth-service";
import { LogoutButton } from "./logout-button";

export default async function DashboardPage() {
  await requireAuth();

  const supabase = await createClient();
  const result = await authService.getCurrentUser(supabase);

  if (!result.success || !result.data) {
    return (
      <div className="min-h-screen bg-zinc-50 px-4 py-8 dark:bg-black">
        <div className="mx-auto max-w-4xl text-sm text-red-600 dark:text-red-400">
          Unable to load your profile. Please try signing in again.
        </div>
      </div>
    );
  }

  const currentUser = result.data;
  const organisation = currentUser.organisation;

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-8 dark:bg-black">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Welcome back, {currentUser.full_name}
            </p>
          </div>
          <LogoutButton />
        </div>

        <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
          <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
            Account Information
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Email
              </dt>
              <dd className="mt-1 text-sm text-black dark:text-zinc-50">
                {currentUser.email}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Full Name
              </dt>
              <dd className="mt-1 text-sm text-black dark:text-zinc-50">
                {currentUser.full_name}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Organisation
              </dt>
              <dd className="mt-1 text-sm text-black dark:text-zinc-50">
                {organisation.name}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Role
              </dt>
              <dd className="mt-1 text-sm text-black dark:text-zinc-50">
                {currentUser.role}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

