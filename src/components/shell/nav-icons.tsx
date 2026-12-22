import {
  Home,
  Building2,
  Compass,
  Handshake,
  ChartGantt,
  ClipboardList,
  ShoppingCart,
  Wallet,
  Users,
  Palette,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { NavIconName } from "@/lib/nav/registry";

export const navIconMap: Record<NavIconName, LucideIcon> = {
  home: Home,
  company: Building2,
  services: Compass,
  clients: Handshake,
  projects: ChartGantt,
  operations: ClipboardList,
  procurement: ShoppingCart,
  finance: Wallet,
  people: Users,
  brand: Palette,
  administration: ShieldCheck,
};
