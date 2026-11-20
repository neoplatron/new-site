import type {
  OrderStatus, PartnerRow, PartnerType, PartnerTypeSettingsRow, ProductRow,
} from "../../integrations/supabase/types";

export type { OrderStatus, PartnerRow, PartnerType, PartnerTypeSettingsRow, ProductRow };

export const PARTNER_TYPES: PartnerType[] = ["dealer", "distributor", "franchise"];

export const TYPE_META: Record<PartnerType, { label: string; plural: string; cls: string }> = {
  dealer: { label: "Dealer", plural: "Dealers", cls: "bg-blue-500/10 text-blue-600 border-blue-500/30" },
  distributor: { label: "Distributor", plural: "Distributors", cls: "bg-orange-500/10 text-orange-600 border-orange-500/30" },
  franchise: { label: "Franchise", plural: "Franchises", cls: "bg-purple-500/10 text-purple-600 border-purple-500/30" },
};

// Same strings are used in the database (partner_type_settings.permissions / partners.permission_overrides).
export const PARTNER_PERMISSIONS = [
  { key: "sales.view", label: "View own sales", group: "Sales" },
  { key: "sales.create", label: "Record sales and invoices", group: "Sales" },
  { key: "stock.view", label: "View stock", group: "Stock" },
  { key: "moq.view", label: "View monthly MOQ", group: "Orders" },
  { key: "orders.view", label: "View purchase orders", group: "Orders" },
  { key: "orders.create", label: "Place purchase orders", group: "Orders" },
  { key: "warranty.view", label: "View warranty registrations", group: "Warranty" },
  { key: "network.view", label: "See linked dealers (distributors)", group: "Network" },
  { key: "reports.export", label: "Export reports (CSV)", group: "Reports" },
  { key: "profile.edit", label: "Edit own profile", group: "Account" },
] as const;
export type PermissionKey = (typeof PARTNER_PERMISSIONS)[number]["key"];

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  submitted: { label: "Submitted", cls: "bg-blue-500/10 text-blue-600 border-blue-500/30" },
  received: { label: "Received", cls: "bg-indigo-500/10 text-indigo-600 border-indigo-500/30" },
  processing: { label: "Processing", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
  dispatched: { label: "Dispatched", cls: "bg-purple-500/10 text-purple-600 border-purple-500/30" },
  delivered: { label: "Delivered", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
  cancelled: { label: "Cancelled", cls: "bg-zinc-500/10 text-zinc-500 border-zinc-500/30" },
};
export const ORDER_STATUSES = Object.keys(ORDER_STATUS_META) as OrderStatus[];
// Orders still waiting on the company.
export const OPEN_ORDER_STATUSES: OrderStatus[] = ["submitted", "received", "processing", "dispatched"];

// Portal URL prefix for each partner type.
export const portalBase = (t: PartnerType) => `/${t}`;

// What my_partner() returns.
export type MyPartner = {
  partner: Omit<PartnerRow, "permission_overrides" | "notes" | "created_by">;
  parent_name: string | null;
  permissions: Record<string, boolean>;
  default_moq: number | null;
  low_stock: number;
};

export const effectivePermission = (
  key: string, settings: PartnerTypeSettingsRow | undefined, overrides: Record<string, boolean>,
) => overrides[key] ?? settings?.permissions[key] ?? false;

export const inr = (n: number) => n.toLocaleString("en-IN");
