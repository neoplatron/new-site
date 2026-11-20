import type { ProspectCategory, ProspectStage, VisitOutcome, VisitVerification } from "../../integrations/supabase/types";
import { supabase } from "../../integrations/supabase/client";

export const CATEGORY_LABEL: Record<ProspectCategory, string> = {
  garage: "Garage", workshop: "Workshop", dealership: "Dealership", accessories_shop: "Accessories shop", other: "Other",
};
export const CATEGORIES = Object.keys(CATEGORY_LABEL) as ProspectCategory[];

export const STAGE_META: Record<ProspectStage, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-blue-500/10 text-blue-600 border-blue-500/30" },
  contacted: { label: "Contacted", cls: "bg-indigo-500/10 text-indigo-600 border-indigo-500/30" },
  interested: { label: "Interested", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
  follow_up: { label: "Follow-up", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
  not_interested: { label: "Not interested", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
  onboarding: { label: "Onboarding", cls: "bg-purple-500/10 text-purple-600 border-purple-500/30" },
  converted: { label: "Converted to dealer", cls: "bg-green-600/10 text-green-700 border-green-600/30" },
};
export const STAGES = Object.keys(STAGE_META) as ProspectStage[];
// Stages a field executive may choose (converting is an admin action).
export const EXEC_STAGES = STAGES.filter((s) => s !== "converted");

export const OUTCOME_META: Record<VisitOutcome, { label: string; cls: string }> = {
  successful: { label: "Successful", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
  rejected: { label: "Rejected", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
  pending: { label: "Pending", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
};

export const VERIFY_META: Record<VisitVerification, { label: string; cls: string }> = {
  pending: { label: "Awaiting review", cls: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
  approved: { label: "Verified", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
  rejected: { label: "Rejected", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
};

export const mapsLink = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`;

// Today in India as YYYY-MM-DD (follow-up dates are plain dates).
export const todayIst = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export type FollowBucket = "overdue" | "today" | "upcoming" | "none";
export function followBucket(date: string | null): FollowBucket {
  if (!date) return "none";
  const t = todayIst();
  return date < t ? "overdue" : date === t ? "today" : "upcoming";
}

// Shrinks a phone photo (often 4 to 12 MB) to a ~1600px JPEG before upload.
export async function shrinkImage(file: File, maxSide = 1600, quality = 0.8): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process the photo"))), "image/jpeg", quality));
}

// Photos are in a private bucket; admins open them through short-lived links.
export async function signedPhotoUrl(path: string): Promise<string | null> {
  const { data } = await supabase.storage.from("visit-photos").createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

export type Executive = { user_id: string; email: string; name: string | null; territory: string | null };
export const execLabel = (e: Pick<Executive, "name" | "email">) => e.name ? `${e.name} (${e.email})` : e.email;
