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
}

export interface NavGroup {
  label: string;
  icon: NavIconName;
  links: NavLink[];
}

export type NavIconName =
  | "home"
  | "corporate"
  | "services"
  | "brand"
  | "network"
  | "sourcing"
  | "hr"
  | "forms"
  | "financials"
  | "projects"
  | "settings";

export const navGroups: NavGroup[] = [
  {
    label: "Home",
    icon: "home",
    links: [{ label: "Landing Page", href: "/home" }],
  },
  {
    label: "Company",
    icon: "corporate",
    links: [
      { label: "Company Information", href: "/corporate/company-brand" },
      { label: "Organizational Chart", href: "/corporate/org-chart" },
      { label: "Accreditations & Permits", href: "/corporate/accreditations" },
      { label: "Document Library", href: "/corporate/documents" },
    ],
  },
  {
    label: "Services",
    icon: "services",
    links: [{ label: "Services Offered", href: "/services/catalog" }],
  },
  {
    label: "Brand & Identity",
    icon: "brand",
    links: [{ label: "Brand Guidelines", href: "/services/brand" }],
  },
  {
    label: "Network",
    icon: "network",
    links: [
      { label: "Sister & Major Accounts", href: "/network/accounts" },
      { label: "Clark HQ & Contacts", href: "/network/contacts" },
    ],
  },
  {
    label: "Sourcing & Events",
    icon: "sourcing",
    links: [
      { label: "Procurement", href: "/sourcing/procurement" },
      { label: "Cost & Pricing Calculator", href: "/sourcing/cost-calculator" },
      { label: "Vendors & Suppliers", href: "/sourcing/vendors" },
      { label: "Contracted Rates", href: "/sourcing/rates" },
      { label: "Upcoming Exhibitions", href: "/sourcing/exhibitions" },
    ],
  },
  {
    label: "HR & Admin",
    icon: "hr",
    links: [
      { label: "Manpower & JDs", href: "/hr/manpower" },
      { label: "Employee Training", href: "/hr/training" },
      { label: "Inventory, Supplies & PRs", href: "/hr/inventory" },
      { label: "Leave, OT & Petty Cash", href: "/hr/leave-petty-cash" },
      { label: "HR Service Desk", href: "/hr-service-desk" },
    ],
  },
  {
    label: "Forms & Budgets",
    icon: "forms",
    links: [
      { label: "Operations Overview & Handoffs", href: "/operations" },
      { label: "Forms", href: "/forms" },
      { label: "Quotation Builder (Draft)", href: "/quotation-draft" },
      { label: "Booking & Proposal Forms", href: "/booking-documents" },
      { label: "Budgets", href: "/budgets" },
      { label: "Operational Reports", href: "/operational-reports" },
    ],
  },
  {
    label: "Financials",
    icon: "financials",
    links: [
      { label: "Payroll", href: "/financials/payroll" },
      { label: "Expenses", href: "/financials/expenses" },
      { label: "Reports", href: "/financials/reports" },
      { label: "Sales & Handlers", href: "/financials/sales" },
    ],
  },
  {
    label: "Project Management",
    icon: "projects",
    links: [{ label: "Projects & Gantt Chart", href: "/project-management" }],
  },
  {
    label: "Administration",
    icon: "settings",
    links: [{label:"Activity Logs",href:"/administration/activity-logs",capability:"audit.read"},{label:"AI Knowledge Base",href:"/administration/knowledge-base",capability:"knowledge.manage"}],
  },
  {
    label: "Settings",
    icon: "settings",
    links: [{ label: "Directory", href: "/settings" }, { label: "Department Master Records", href: "/settings/master-data" }],
  },
];

export function findActiveGroupLabel(pathname: string): string | null {
  for (const group of navGroups) {
    if (group.links.some((link) => pathname.startsWith(link.href))) {
      return group.label;
    }
  }
  return null;
}
