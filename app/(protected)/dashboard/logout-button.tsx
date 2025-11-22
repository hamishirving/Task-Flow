"use client";

import { useTransition } from "react";
import { logoutAction } from "./actions";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <Button onClick={handleLogout} disabled={isPending} variant="ghost">
      {isPending ? "Signing out..." : "Sign Out"}
    </Button>
  );
}
