/**
 * Central navigation registry.
 *
 * Route inventory follows the master implementation brief section 5 —
 * a proposed/reconciled target, not a MET-approved sitemap. Capability
 * strings are placeholders for the future server-side authorization
 * layer; nothing reads them yet since there is no backend/auth in this
 * frontend-only milestone.
 */

export interface NavLink {
  label: string;
  href: string;
  capability?: string;
  /** Hidden from the sidebar unless the signed-in role is an administrator. */
  adminOnly?: boolean;
}

export interface NavGroup {
  label: string;
  icon: NavIconName;
  links: NavLink[];
}

export type NavIconName =
  | "home"
  | "company"
  | "services"
  | "clients"
  | "projects"
  | "operations"
  | "procurement"
  | "finance"
  | "people"
  | "brand"
  | "administration";

export const navGroups: NavGroup[] = [
  {
    label: "Home",
    icon: "home",
    links: [{ label: "Landing Page", href: "/home" }],
  },
  {
    label: "Company",
    icon: "company",
    links: [
      { label: "Company Overview", href: "/corporate/company-brand" },
      { label: "Organizational Chart", href: "/corporate/org-chart" },
      { label: "Permits & Accreditations", href: "/corporate/accreditations" },
      { label: "Company Documents", href: "/corporate/documents" },
    ],
  },
  {
    label: "Services",
    icon: "services",
    links: [{ label: "Service Catalog", href: "/services/catalog" }],
  },
  {
    label: "Clients & Contacts",
    icon: "clients",
    links: [
      { label: "Sister Companies & Key Accounts", href: "/network/accounts" },
      { label: "Clark HQ & Contacts", href: "/network/contacts" },
    ],
  },
  {
    label: "Projects",
    icon: "projects",
    links: [{ label: "Projects & Gantt Chart", href: "/project-management" }],
  },
  {
    label: "Operations",
    icon: "operations",
    links: [
      { label: "Operations Overview & Handoffs", href: "/operations" },
      { label: "Forms", href: "/forms" },
      { label: "Bookings & Proposals", href: "/booking-documents" },
      { label: "Quotation Builder", href: "/quotation-draft" },
      { label: "Budgets", href: "/budgets" },
      { label: "Operations Reports", href: "/operational-reports" },
    ],
  },
  {
    label: "Procurement & Events",
    icon: "procurement",
    links: [
      { label: "Procurement", href: "/sourcing/procurement" },
      { label: "Cost & Pricing Calculator", href: "/sourcing/cost-calculator" },
      { label: "Vendors & Suppliers", href: "/sourcing/vendors" },
      { label: "Contracted Rates", href: "/sourcing/rates" },
      { label: "Upcoming Exhibitions", href: "/sourcing/exhibitions" },
    ],
  },
  {
    label: "Finance",
    icon: "finance",
    links: [
      { label: "Sales & Handlers", href: "/financials/sales" },
      { label: "Expenses", href: "/financials/expenses" },
      { label: "Payroll", href: "/financials/payroll" },
      { label: "Financial Reports", href: "/financials/reports" },
    ],
  },
  {
    label: "People & Admin",
    icon: "people",
    links: [
      { label: "Employees & Job Descriptions", href: "/hr/manpower" },
      { label: "Employee Training", href: "/hr/training" },
      { label: "Inventory & Supply Requests", href: "/hr/inventory" },
      { label: "Leave Requests", href: "/hr/leave" },
      { label: "Overtime Requests", href: "/hr/overtime" },
      { label: "Petty Cash Requests", href: "/hr/petty-cash" },
    ],
  },
  {
    label: "Brand",
    icon: "brand",
    links: [{ label: "Brand Guidelines", href: "/services/brand" }],
  },
  {
    label: "Administration",
    icon: "administration",
    links: [
      { label: "Directory", href: "/settings" },
      { label: "Department Records", href: "/settings/master-data" },
      { label: "Activity Logs", href: "/administration/activity-logs", capability: "audit.read", adminOnly: true },
      { label: "AI Knowledge Base", href: "/administration/knowledge-base", capability: "knowledge.manage", adminOnly: true },
    ],
  },
];

/** A link matches its own route and any route beneath it, never a route that merely shares a prefix. */
const covers = (href: string, pathname: string) => pathname === href || pathname.startsWith(href + "/");

/** The most specific link for a route, so /settings/master-data is never claimed by /settings. */
export function findActiveLink(pathname: string): { group: NavGroup; link: NavLink } | null {
  let best: { group: NavGroup; link: NavLink } | null = null;
  for (const group of navGroups) {
    for (const link of group.links) {
      if (covers(link.href, pathname) && (!best || link.href.length > best.link.href.length)) best = { group, link };
    }
  }
  return best;
}

export function findActiveGroupLabel(pathname: string): string | null {
  return findActiveLink(pathname)?.group.label ?? null;
}
