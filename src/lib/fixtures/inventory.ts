/**
 * DEV FIXTURE — Inventory, Supplies & Purchase Requests.
 *
 * Synthetic placeholder data (master brief section 9, step 2).
 */

export interface Asset {
  id: string;
  assetId: string;
  name: string;
  category: string;
  model: string;
  serial: string;
  quantity: number;
  unitValue: number;
  assignedTo: string;
}

export const assets: Asset[] = [
  { id: "a1", assetId: "EQ-IT-0001", name: "Laptop", category: "IT Equipment", model: "Dell Latitude 5440", serial: "DL5440-1123", quantity: 1, unitValue: 52000, assignedTo: "A. Reyes" },
  { id: "a2", assetId: "EQ-IT-0002", name: "Laptop", category: "IT Equipment", model: "Dell Latitude 5440", serial: "DL5440-1124", quantity: 1, unitValue: 52000, assignedTo: "J. Bautista" },
  { id: "a3", assetId: "EQ-IT-0003", name: "Keyboard", category: "IT Equipment", model: "A4Tech KLS-20", serial: "A4K-0423", quantity: 1, unitValue: 650, assignedTo: "M. Torres" },
  { id: "a4", assetId: "SU-OFC-0004", name: "Printer", category: "Office Equipment", model: "HP LaserJet M211", serial: "HPLJ-0098", quantity: 1, unitValue: 8500, assignedTo: "Shared — HR & Admin" },
  { id: "a5", assetId: "SU-OFC-0005", name: "Office Chair", category: "Furniture", model: "Ergo Plus", serial: "—", quantity: 4, unitValue: 3200, assignedTo: "Unassigned" },
  { id: "a6", assetId: "EQ-IT-0006", name: "Monitor", category: "IT Equipment", model: "Samsung 24\" FHD", serial: "SM24-0771", quantity: 1, unitValue: 6200, assignedTo: "R. Cruz" },
];

export type PRStatus = "pending" | "approved" | "rejected" | "completed";

export interface PurchaseRequest {
  id: string;
  reference: string;
  date: string;
  vendor: string;
  purpose: string;
  amount: number;
  status: PRStatus;
  approver: string;
}

export const purchaseRequests: PurchaseRequest[] = [
  { id: "pr1", reference: "PR-2026-115", date: "2026-11-28", vendor: "Various Suppliers", purpose: "Laptops (3 units)", amount: 180000, status: "approved", approver: "E. Garcia" },
  { id: "pr2", reference: "PR-2026-116", date: "2026-11-27", vendor: "Canon Philippines", purpose: "Printer and Ink Supplies", amount: 24500, status: "completed", approver: "E. Garcia" },
  { id: "pr3", reference: "PR-2026-117", date: "2026-11-25", vendor: "WTC Manila Vendor", purpose: "Event Booth Materials", amount: 75000, status: "pending", approver: "B. Decena" },
  { id: "pr4", reference: "PR-2026-118", date: "2026-11-24", vendor: "Various (Domestic Airline)", purpose: "Client Familiarization Trip", amount: 220000, status: "approved", approver: "E. Garcia" },
  { id: "pr5", reference: "PR-2026-119", date: "2026-11-22", vendor: "Office Furniture Supplier", purpose: "Conference Room Furniture", amount: 95000, status: "rejected", approver: "B. Decena" },
];
