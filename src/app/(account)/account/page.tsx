import { redirect } from "next/navigation";
import { protectedStaging } from "@/lib/auth-foundation/mode";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountSettings } from "@/components/data/AccountSettings";

export const metadata: Metadata = { title: "Account Settings · MET Company Portal" };

export default function Page() {
  if (protectedStaging) redirect("/login");
  return (
    <Suspense>
      <AccountSettings />
    </Suspense>
  );
}
