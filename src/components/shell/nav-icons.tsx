import {
  Building2,
  Compass,
  Globe,
  ShoppingCart,
  Users,
  FileText,
  LineChart,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { NavIconName } from "@/lib/nav/registry";

export const navIconMap: Record<NavIconName, LucideIcon> = {
  corporate: Building2,
  services: Compass,
  network: Globe,
  sourcing: ShoppingCart,
  hr: Users,
  forms: FileText,
  financials: LineChart,
  settings: Settings,
};
