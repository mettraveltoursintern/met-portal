import {
  Home,
  Building2,
  Compass,
  Palette,
  Globe,
  ShoppingCart,
  Users,
  FileText,
  LineChart,
  ListChecks,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { NavIconName } from "@/lib/nav/registry";

export const navIconMap: Record<NavIconName, LucideIcon> = {
  home: Home,
  corporate: Building2,
  services: Compass,
  brand: Palette,
  network: Globe,
  sourcing: ShoppingCart,
  hr: Users,
  forms: FileText,
  financials: LineChart,
  projects: ListChecks,
  settings: Settings,
};
