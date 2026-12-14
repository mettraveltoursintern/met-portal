import { redirect } from "next/navigation";
import { protectedStaging } from "@/lib/auth-foundation/mode";

export default function RootPage() {
  redirect(protectedStaging ? "/login" : "/operations");
}
