import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth/AuthShell";

// Shared layout so the left brand panel stays mounted when switching
// between /login and /signup — its entrance animation plays once, not
// on every switch. Only the form card on the right changes.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
