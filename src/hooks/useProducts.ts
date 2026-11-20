import { useEffect, useState } from "react";
import { supabase } from "../integrations/supabase/client";
import type { ProductRow } from "../integrations/supabase/types";

// Products are small and rarely change; one fetch per page load is enough.
export function useProducts(includeInactive = false) {
  const [products, setProducts] = useState<ProductRow[]>([]);
  useEffect(() => {
    let off = false;
    let q = supabase.from("products").select("*").order("sort");
    if (!includeInactive) q = q.eq("active", true);
    q.then(({ data }) => { if (!off) setProducts((data ?? []) as unknown as ProductRow[]); });
    return () => { off = true; };
  }, [includeInactive]);
  const nameOf = (id: string) => products.find((p) => p.id === id)?.name ?? "Unknown product";
  return { products, nameOf };
}
