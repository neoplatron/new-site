import { supabase } from "../../integrations/supabase/client";
import type { OrderStatus } from "../../integrations/supabase/types";

export type OrderFull = {
  id: string; order_number: string; partner_id: string; status: OrderStatus; notes: string | null
  created_at: string; updated_at: string; delivered_at: string | null
  purchase_order_items: { product_id: string; quantity: number }[]
  purchase_order_events: { id: string; status: string | null; note: string | null; created_by_email: string | null; created_at: string }[]
}

// Orders visible to the signed-in user (RLS decides), newest first, with items and history.
export async function fetchOrders(partnerId?: string): Promise<OrderFull[]> {
  let q = supabase
    .from("purchase_orders")
    .select("*, purchase_order_items(product_id, quantity), purchase_order_events(id, status, note, created_by_email, created_at)")
    .order("created_at", { ascending: false });
  if (partnerId) q = q.eq("partner_id", partnerId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as OrderFull[];
}

export const orderQty = (o: OrderFull) => o.purchase_order_items.reduce((n, i) => n + i.quantity, 0);
