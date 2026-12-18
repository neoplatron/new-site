import { useRef, useState } from "react";
import { Camera, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { supabase } from "../integrations/supabase/client";

export interface BeforePhoto { slot: string; label?: string; name?: string; type?: string; url?: string }

// Photos taken with the 5 litre reserve light on, before the kit is installed. Used for the mileage test.
export const MAX_BEFORE_PHOTOS = 6;

const readAsDataUrl = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

// Shrink big phone photos so the upload is quick; falls back to the original file.
export async function prepareImage(file: File): Promise<{ data: string; name: string; type: string }> {
  try {
    if (file.size > 300 * 1024) {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.75));
      if (blob && blob.size < file.size) return { data: await readAsDataUrl(blob), name: file.name.replace(/\.[^.]+$/, "") + ".jpg", type: "image/jpeg" };
    }
  } catch { /* use the original */ }
  return { data: await readAsDataUrl(file), name: file.name || "photo.jpg", type: file.type || "image/jpeg" };
}

// Upload one before-mileage photo to an existing registration; returns the updated list.
export async function uploadBeforePhoto(uid: string, file: File, phone?: string): Promise<BeforePhoto[]> {
  const img = await prepareImage(file);
  const { data, error } = await supabase.functions.invoke("upload-warranty-files", {
    timeout: 45000,
    body: { action: "before-photo", verificationUid: uid, phone, ...img },
  });
  if (error) throw new Error((data as { error?: string } | null)?.error ?? error.message);
  return (data as { photos: BeforePhoto[] }).photos;
}

/** Add / remove before-mileage photos on a saved warranty. `asStaff` skips the phone check (signed-in admin). */
export default function BeforeMileagePhotos({
  uid, photos, onChange, asStaff = false,
}: { uid: string; photos: BeforePhoto[]; onChange: (p: BeforePhoto[]) => void; asStaff?: boolean }) {
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const needPhone = !asStaff && phone.replace(/\D/g, "").length < 10;

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setMsg("");
    try {
      let list = photos;
      for (const f of Array.from(files).slice(0, MAX_BEFORE_PHOTOS - photos.length)) {
        if (!f.type.startsWith("image/")) { setMsg("Only image files can be added."); continue; }
        list = await uploadBeforePhoto(uid, f, asStaff ? undefined : phone);
        onChange(list);
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const remove = async (slot: string) => {
    setBusy(true); setMsg("");
    const { data, error } = await supabase.functions.invoke("upload-warranty-files", {
      body: { action: "before-photo-remove", verificationUid: uid, slot, phone: asStaff ? undefined : phone },
    });
    if (error) setMsg((data as { error?: string } | null)?.error ?? error.message);
    else onChange((data as { photos: BeforePhoto[] }).photos);
    setBusy(false);
  };

  return (
    <div className="rounded-xl border border-border dark:border-d-border p-4 space-y-3">
      <div>
        <h4 className="font-semibold text-text dark:text-d-text">Before-Mileage Photos (5L reserve)</h4>
        <p className="text-xs text-text-muted dark:text-d-text-muted">
          Photos with the reserve light on, taken before the kit was installed. Needed for any money-back claim.
        </p>
      </div>

      {photos.length > 0 ? (
        <ul className="space-y-1.5">
          {photos.map((p) => (
            <li key={p.slot} className="flex items-center gap-2 text-sm">
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-primary hover:underline min-w-0">
                <ExternalLink className="w-4 h-4 shrink-0" /> <span className="truncate">{p.label ?? p.name ?? "Photo"}</span>
              </a>
              <button disabled={busy || needPhone} onClick={() => remove(p.slot)} aria-label="Remove photo" className="ml-auto text-red-500 disabled:opacity-40">
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-text-muted dark:text-d-text-muted">No before-mileage photos added yet.</p>
      )}

      {!asStaff && (
        <input
          type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter the phone number used at registration to add/remove photos"
          className="w-full px-3 py-2 text-sm rounded-lg border border-border dark:border-d-border bg-bg dark:bg-d-bg"
        />
      )}

      {photos.length < MAX_BEFORE_PHOTOS && (
        <>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
          <button
            type="button" disabled={busy || needPhone} onClick={() => input.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium disabled:opacity-50"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />} Add photo
          </button>
        </>
      )}
      {msg && <p className="text-sm text-red-600">{msg}</p>}
    </div>
  );
}
