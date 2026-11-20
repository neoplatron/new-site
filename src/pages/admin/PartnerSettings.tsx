import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import { PARTNER_PERMISSIONS, PARTNER_TYPES, TYPE_META, type PartnerTypeSettingsRow, type ProductRow } from "../../components/partners/partnerTypes";
import { card, errMsg, ghostBtn, input, label, primaryBtn } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import { useRequireRole } from "../../hooks/useRequireRole";

type Draft = { permissions: Record<string, boolean>; default_moq: string; default_low_stock: string };

// Category defaults: what each partner type can do, its monthly MOQ, and the products list.
export default function PartnerSettings() {
  const { role, email, ready } = useRequireRole(["master", "admin"]);
  const [drafts, setDrafts] = useState<Record<string, Draft> | null>(null);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [newProduct, setNewProduct] = useState("");

  const load = useCallback(async () => {
    const [s, p] = await Promise.all([
      supabase.from("partner_type_settings").select("*"),
      supabase.from("products").select("*").order("sort"),
    ]);
    const d: Record<string, Draft> = {};
    for (const r of (s.data ?? []) as unknown as PartnerTypeSettingsRow[]) {
      d[r.type] = { permissions: { ...r.permissions }, default_moq: r.default_moq?.toString() ?? "", default_low_stock: String(r.default_low_stock) };
    }
    setDrafts(d);
    setProducts((p.data ?? []) as unknown as ProductRow[]);
  }, []);
  useEffect(() => { if (ready) load(); }, [ready, load]);

  const save = async () => {
    if (!drafts) return;
    setSaving(true);
    try {
      for (const t of PARTNER_TYPES) {
        const d = drafts[t];
        const { error } = await supabase.from("partner_type_settings").update({
          permissions: d.permissions,
          default_moq: d.default_moq.trim() === "" ? null : Number(d.default_moq),
          default_low_stock: Number(d.default_low_stock) || 0,
          updated_at: new Date().toISOString(),
        }).eq("type", t);
        if (error) throw error;
      }
      alert("Saved. Partners see the change the next time their page loads.");
    } catch (e) {
      alert("Could not save: " + errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const addProduct = async () => {
    const name = newProduct.trim();
    if (!name) return;
    const { error } = await supabase.from("products").insert({ name, sort: products.length + 1 });
    if (error) return alert("Could not add product: " + errMsg(error));
    setNewProduct("");
    load();
  };
  const removeProduct = async (p: ProductRow) => {
    if (!confirm(`Permanently delete ${p.name}? Its order lines and stock rows are removed; past sales stay as "kit not specified". Deactivate it instead if you only want to hide it. This cannot be undone.`)) return;
    const { data, error } = await supabase.from("products").delete().eq("id", p.id).select("id");
    if (error || !data?.length) return alert("Could not delete: " + (error ? errMsg(error) : "not permitted"));
    load();
  };
  const toggleProduct = async (p: ProductRow) => {
    const { error } = await supabase.from("products").update({ active: !p.active }).eq("id", p.id);
    if (error) return alert(errMsg(error));
    load();
  };

  if (!ready || !drafts) return <BrandLoader fullScreen />;
  const setD = (t: string, patch: Partial<Draft>) => setDrafts((d) => ({ ...d!, [t]: { ...d![t], ...patch } }));

  return (
    <AdminLayout role={role} email={email} title="Partner Settings" actions={
      <button onClick={save} disabled={saving} className={primaryBtn}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save changes"}</button>
    }>
      <SEO title="Partner Settings - Neoplatron Admin" noindex />
      <div className="max-w-5xl space-y-8">
        <section>
          <h2 className="font-bold mb-1">Default permissions by category</h2>
          <p className="text-sm text-text-muted dark:text-d-text-muted mb-3">Applies to every partner of that type. Open a single partner, then Permissions, to override it for them.</p>
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full text-sm">
              <thead className="text-text-muted">
                <tr><th className="p-3 text-left font-medium">Permission</th>{PARTNER_TYPES.map((t) => <th key={t} className="p-3 font-medium">{TYPE_META[t].label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-d-border">
                {PARTNER_PERMISSIONS.map(({ key, label: l }) => (
                  <tr key={key}>
                    <td className="p-3">{l}</td>
                    {PARTNER_TYPES.map((t) => (
                      <td key={t} className="p-3 text-center">
                        <input type="checkbox" className="w-4 h-4 accent-primary" checked={!!drafts[t].permissions[key]}
                          onChange={(e) => setD(t, { permissions: { ...drafts[t].permissions, [key]: e.target.checked } })} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="font-bold mb-3">Monthly MOQ and low-stock level</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {PARTNER_TYPES.map((t) => (
              <div key={t} className={`${card} p-4 space-y-3`}>
                <div className="font-medium">{TYPE_META[t].label}</div>
                <div>
                  <label className={label}>Monthly MOQ (kits){t === "dealer" ? " - to be finalised" : ""}</label>
                  <input className={input} inputMode="numeric" placeholder="No minimum" value={drafts[t].default_moq} onChange={(e) => setD(t, { default_moq: e.target.value.replace(/\D/g, "") })} />
                </div>
                <div>
                  <label className={label}>Low-stock level (kits)</label>
                  <input className={input} inputMode="numeric" value={drafts[t].default_low_stock} onChange={(e) => setD(t, { default_low_stock: e.target.value.replace(/\D/g, "") })} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-bold mb-3">Products</h2>
          <div className={`${card} p-4 space-y-3`}>
            {products.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className={`flex-1 ${p.active ? "" : "line-through text-text-muted"}`}>{p.name}</span>
                <button onClick={() => toggleProduct(p)} className={ghostBtn}>{p.active ? "Deactivate" : "Activate"}</button>
                {role === "master" && <button onClick={() => removeProduct(p)} className="text-sm text-red-500 hover:underline">Delete</button>}
              </div>
            ))}
            <div className="flex gap-2 pt-2 border-t border-border dark:border-d-border">
              <input className={input} placeholder="New product name" value={newProduct} onChange={(e) => setNewProduct(e.target.value)} />
              <button onClick={addProduct} className={ghostBtn}><Plus className="w-4 h-4" />Add</button>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
