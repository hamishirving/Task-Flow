"use client";

import { useTransition } from "react";
import { logoutAction } from "@/app/(protected)/dashboard/actions";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export function SidebarUserButton() {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <DropdownMenuItem onClick={handleLogout} disabled={isPending}>
      {isPending ? "Signing out..." : "Sign Out"}
    </DropdownMenuItem>
  );
}
