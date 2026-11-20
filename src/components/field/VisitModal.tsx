import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Check, Loader2, MapPin, X } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import type { ProspectRow, VisitOutcome } from "../../integrations/supabase/types";
import { errMsg, ghostBtn, input, label, primaryBtn } from "../partners/ui";
import { EXEC_STAGES, OUTCOME_META, STAGE_META, mapsLink, shrinkImage, todayIst } from "./fieldTypes";

type Gps = { lat: number; lng: number; accuracy: number };

type Props = { prospect: ProspectRow; onClose: () => void; onSaved: () => void };

// One visit: GPS check-in, photo proof, outcome and follow-up. Both GPS and photo are required.
export default function VisitModal({ prospect, onClose, onSaved }: Props) {
  const [gps, setGps] = useState<Gps | null>(null);
  const [gpsError, setGpsError] = useState("");
  const [locating, setLocating] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [outcome, setOutcome] = useState<VisitOutcome>("pending");
  const [stage, setStage] = useState(prospect.stage === "converted" ? "onboarding" : prospect.stage);
  const [summary, setSummary] = useState("");
  const [remarks, setRemarks] = useState("");
  const [follow, setFollow] = useState(false);
  const [followDate, setFollowDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const locate = useCallback(() => {
    setGpsError("");
    if (!navigator.geolocation) return setGpsError("This browser cannot share location.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setGpsError(err.code === err.PERMISSION_DENIED
          ? "Location is blocked. Allow location for this site in your browser settings, then try again."
          : "Could not get your location. Move to an open area and try again.");
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  }, []);

  // Ask for the location as soon as the visit starts.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { locate(); }, [locate]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pickPhoto = (f: File | null) => {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(f);
    setPreview(f ? URL.createObjectURL(f) : "");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!gps) return setError("Location is required to check in. Tap 'Get location'.");
    if (!photo) return setError("Take a photo of the shop or a selfie at the location.");
    if (follow && !followDate) return setError("Choose the follow-up date.");
    if (follow && followDate < todayIst()) return setError("The follow-up date cannot be in the past.");
    setSaving(true);
    let path = "";
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("You are signed out. Please sign in again.");
      const id = crypto.randomUUID();
      path = `${session.user.id}/${id}.jpg`;
      const blob = await shrinkImage(photo);
      const up = await supabase.storage.from("visit-photos").upload(path, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;

      const { error: vErr } = await supabase.from("field_visits").insert({
        id, prospect_id: prospect.id, lat: gps.lat, lng: gps.lng, accuracy_m: gps.accuracy, photo_path: path,
        outcome, summary: summary.trim() || null, remarks: remarks.trim() || null,
        followup_required: follow, next_followup_at: follow ? followDate : null,
      });
      if (vErr) throw vErr;

      if (stage !== prospect.stage) {
        const { error: pErr } = await supabase.from("prospects").update({ stage }).eq("id", prospect.id);
        if (pErr) console.error("Visit saved but the prospect stage was not updated:", pErr);
      }
      onSaved();
    } catch (err) {
      if (path) await supabase.storage.from("visit-photos").remove([path]);
      setError(errMsg(err));
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-lg max-h-[95vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-bg-light dark:bg-d-bg-light p-5 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold">Visit</h2>
            <p className="text-sm text-text-muted dark:text-d-text-muted truncate">{prospect.business_name}{prospect.city ? `, ${prospect.city}` : ""}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"><X className="w-5 h-5" /></button>
        </div>

        <div className={`rounded-xl border p-3 text-sm ${gps ? "border-emerald-400/50 bg-emerald-500/5" : "border-border dark:border-d-border"}`}>
          <div className="flex items-center gap-2">
            <MapPin className={`w-4 h-4 ${gps ? "text-emerald-600" : ""}`} />
            <span className="font-medium flex-1">{gps ? "Location captured" : locating ? "Getting location…" : "Location needed"}</span>
            <button type="button" onClick={locate} disabled={locating} className="text-primary text-xs font-medium hover:underline disabled:opacity-50">{gps ? "Refresh" : "Get location"}</button>
          </div>
          {gps && (
            <div className="mt-1 text-xs text-text-muted dark:text-d-text-muted">
              Accurate to about {Math.round(gps.accuracy)} m ·{" "}
              <a className="text-primary hover:underline" href={mapsLink(gps.lat, gps.lng)} target="_blank" rel="noreferrer">View on map</a>
              {gps.accuracy > 150 && <span className="text-amber-600"> · Weak signal, try again outdoors</span>}
            </div>
          )}
          {gpsError && <div className="mt-1 text-xs text-red-600">{gpsError}</div>}
        </div>

        <div>
          <label className={label}>Photo proof *</label>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)} />
          {preview ? (
            <div className="relative">
              <img src={preview} alt="Visit proof" className="w-full max-h-56 object-cover rounded-xl" />
              <button type="button" onClick={() => fileRef.current?.click()} className={`${ghostBtn} absolute bottom-2 right-2 !h-8 bg-bg-light/90`}>Retake</button>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} className="w-full h-28 rounded-xl border-2 border-dashed border-border dark:border-d-border flex flex-col items-center justify-center gap-1 text-text-muted dark:text-d-text-muted hover:border-primary hover:text-primary transition">
              <Camera className="w-6 h-6" />
              <span className="text-sm">Take photo of the shop or a selfie there</span>
            </button>
          )}
        </div>

        <div>
          <label className={label}>Visit outcome</label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(OUTCOME_META) as VisitOutcome[]).map((o) => (
              <button key={o} type="button" onClick={() => setOutcome(o)}
                className={`h-10 rounded-lg border text-sm font-medium transition ${outcome === o ? OUTCOME_META[o].cls + " ring-2 ring-current/30" : "border-border dark:border-d-border"}`}>
                {OUTCOME_META[o].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={label}>Prospect status after this visit</label>
          <select className={input} value={stage} onChange={(e) => setStage(e.target.value as typeof stage)}>
            {EXEC_STAGES.map((s) => <option key={s} value={s}>{STAGE_META[s].label}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>What happened (summary)</label>
          <textarea className={`${input} h-20 py-2`} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div>
          <label className={label}>Remarks</label>
          <input className={input} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="w-4 h-4 accent-primary" checked={follow} onChange={(e) => setFollow(e.target.checked)} />
            Follow-up needed
          </label>
          {follow && <input className={input} type="date" min={todayIst()} value={followDate} onChange={(e) => setFollowDate(e.target.value)} />}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className={`${primaryBtn} w-full`}>
          {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving…</> : <><Check className="w-4 h-4" />Save visit</>}
        </button>
      </form>
    </div>
  );
}
