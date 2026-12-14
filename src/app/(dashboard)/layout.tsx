import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { protectedStaging } from "@/lib/auth-foundation/mode";
import { AppShell } from "@/components/shell/AppShell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  if (protectedStaging) redirect("/login");
  return <AppShell>{children}</AppShell>;
}
