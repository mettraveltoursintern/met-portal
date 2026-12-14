import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountSettings } from "@/components/data/AccountSettings";

export const metadata: Metadata = { title: "Account Settings · MET Executive OS" };

export default function Page() {
  return (
    <Suspense>
      <AccountSettings />
    </Suspense>
  );
}
