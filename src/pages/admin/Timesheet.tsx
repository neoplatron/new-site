import BrandLoader from "../../components/admin/BrandLoader";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, CalendarDays, ChevronLeft, ChevronRight, Clock, Loader2, MapPin, Phone, Plus, RefreshCw, Trash2, X } from "lucide-react";
import type { Database } from "../../integrations/supabase/types";
import AdminLayout from "../../components/admin/AdminLayout";
import SEO from "../../components/SEO";
import { supabase } from "../../integrations/supabase/client";
import { useAdminRole } from "../../hooks/useAdminRole";
import {
  OUTCOME_LABEL, STATUS_META, addDays, ymd,
  type CallOutcome, type Lead, type LeadCall,
} from "../../components/leads/leadTypes";

type LeadLite = Pick<Lead, "id" | "full_name" | "mobile" | "city" | "state" | "status">;
type WorkEntry = Database["public"]["Tables"]["timesheet_entries"]["Row"];
type Visit = {
  id: string; prospect_id: string; executive_id: string; executive_email: string | null;
  checked_in_at: string; outcome: "successful" | "rejected" | "pending"; summary: string | null;
};
type ProspectLite = { id: string; business_name: string; city: string | null };

const OUTCOME_CLS: Record<CallOutcome, string> = {
  answered: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  not_answered: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  busy: "bg-orange-500/10 text-orange-600 border-orange-500/30",
  switched_off: "bg-zinc-500/10 text-zinc-600 border-zinc-500/30",
  wrong_number: "bg-red-500/10 text-red-600 border-red-500/30",
};
const VISIT_CLS = {
  successful: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  rejected: "bg-red-500/10 text-red-600 border-red-500/30",
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/30",
} as const;

type Item =
  | { kind: "call"; t: number; call: LeadCall }
  | { kind: "visit"; t: number; visit: Visit }
  | { kind: "work"; t: number; entry: WorkEntry };

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
const clock = (hm: string) => time(`2000-01-01T${hm.slice(0, 5)}:00`);
const hourLabel = (h: number) => `${clock(`${String(h).padStart(2, "0")}:00`)} - ${clock(`${String((h + 1) % 24).padStart(2, "0")}:00`)}`;
const toMin = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
const minutesBetween = (a: string, b: string) => Math.max(0, toMin(b) - toMin(a));
const fmtDuration = (m: number) => {
  m = Math.round(m);
  if (m <= 0) return "0m";
  return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m}m`;
};
const plusHour = (hm: string) => {
  const m = Math.min(toMin(hm) + 60, 23 * 60 + 59);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const pad = (n: number) => String(n).padStart(2, "0");
const fieldLabel = "text-xs font-medium text-text-muted dark:text-d-text-muted mb-1.5";
const muted = "text-text-muted dark:text-d-text-muted";
const card = "rounded-2xl bg-bg-light dark:bg-d-bg-light border border-border dark:border-d-border";

const input =
  "px-3 py-2 rounded-lg border-2 border-border dark:border-d-border bg-bg dark:bg-d-bg text-text dark:text-d-text text-sm focus:outline-none focus:border-primary";

// 12-hour time picker (hour / minute / AM-PM). `value` and `onChange` use 24-hour "HH:MM".
function TimePicker12({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const h24 = Number(value.slice(0, 2));
  const min = Number(value.slice(3, 5));
  const pm = h24 >= 12;
  const h12 = h24 % 12 || 12;
  const set = (h: number, m: number, isPm: boolean) => onChange(`${pad((h % 12) + (isPm ? 12 : 0))}:${pad(m)}`);
  const minutes = [...new Set([...Array.from({ length: 12 }, (_, i) => i * 5), min])].sort((a, b) => a - b);
  const cls = `${input} px-2 rounded-xl flex-1 min-w-0`;
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={label}>
      <select className={cls} value={h12} onChange={(e) => set(Number(e.target.value), min, pm)} aria-label={`${label} hour`}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => <option key={h} value={h}>{h}</option>)}
      </select>
      <span>:</span>
      <select className={cls} value={min} onChange={(e) => set(h12, Number(e.target.value), pm)} aria-label={`${label} minute`}>
        {minutes.map((m) => <option key={m} value={m}>{pad(m)}</option>)}
      </select>
      <select className={cls} value={pm ? "PM" : "AM"} onChange={(e) => set(h12, min, e.target.value === "PM")} aria-label={`${label} AM or PM`}>
        <option>AM</option>
        <option>PM</option>
      </select>
    </div>
  );
}

const minOfDay = (t: number) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
const dayOf = (t: number) => ymd(new Date(t));
const monday = (d: Date) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };

type DayStat = { calls: number; answered: number; visits: number; workMin: number; activeMin: number };

// Day-wise and month-wise log of each team member's work.
// Telecallers see calls, field executives see places visited; admin and master can pick any member.
export default function Timesheet() {
  const { role, email, userId, loading: roleLoading } = useAdminRole();
  const [day, setDay] = useState(() => ymd(new Date()));
  const [member, setMember] = useState(""); // email; "" = everyone (admin/master only)
  const [calls, setCalls] = useState<LeadCall[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [leadMap, setLeadMap] = useState<Map<string, LeadLite>>(new Map());
  const [prospectMap, setProspectMap] = useState<Map<string, ProspectLite>>(new Map());
  const [names, setNames] = useState<Map<string, string>>(new Map());
  const [roles, setRoles] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [workStart, setWorkStart] = useState(() => `${pad(new Date().getHours())}:00`);
  const [workEnd, setWorkEnd] = useState(() => plusHour(`${pad(new Date().getHours())}:00`));
  const [workText, setWorkText] = useState("");
  const [saving, setSaving] = useState(false);
  const [showWork, setShowWork] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);

  const canSeeAll = role === "master" || role === "admin";
  const monthKey = day.slice(0, 7);

  // The whole month is loaded once; the day view and the month summary are both derived from it.
  const load = useCallback(async () => {
    if (!role) return;
    setLoading(true);
    const [y, m] = monthKey.split("-").map(Number);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 1);
    const firstDay = ymd(start);
    const lastDay = ymd(addDays(end, -1));

    const all: LeadCall[] = [];
    for (let from = 0; ; from += 1000) {
      let q = supabase
        .from("lead_calls")
        .select("*")
        .gte("created_at", start.toISOString())
        .lt("created_at", end.toISOString())
        .order("created_at", { ascending: true })
        .range(from, from + 999);
      if (!canSeeAll) q = q.eq("called_by", userId);
      const { data, error } = await q;
      if (error) { console.error("Error loading timesheet:", error); break; }
      all.push(...((data ?? []) as LeadCall[]));
      if (!data || data.length < 1000) break;
    }
    // Rows created by the sheet import are history, not work done by a person.
    const real = all.filter((c) => c.called_by_email !== "Sheet import");

    const ids = [...new Set(real.map((c) => c.lead_id))];
    const map = new Map<string, LeadLite>();
    for (let i = 0; i < ids.length; i += 100) {
      const { data } = await supabase
        .from("leads")
        .select("id, full_name, mobile, city, state, status")
        .in("id", ids.slice(i, i + 100));
      (data ?? []).forEach((l) => map.set(l.id, l as LeadLite));
    }

    // Field visits (row-level security limits executives to their own).
    const vis: Visit[] = [];
    for (let from = 0; ; from += 1000) {
      let q = supabase
        .from("field_visits")
        .select("id, prospect_id, executive_id, executive_email, checked_in_at, outcome, summary")
        .gte("checked_in_at", start.toISOString())
        .lt("checked_in_at", end.toISOString())
        .order("checked_in_at", { ascending: true })
        .range(from, from + 999);
      if (!canSeeAll) q = q.eq("executive_id", userId);
      const { data, error } = await q;
      if (error) { console.error("Error loading visits:", error); break; }
      vis.push(...((data ?? []) as Visit[]));
      if (!data || data.length < 1000) break;
    }
    const pids = [...new Set(vis.map((v) => v.prospect_id))];
    const pmap = new Map<string, ProspectLite>();
    for (let i = 0; i < pids.length; i += 100) {
      const { data } = await supabase
        .from("prospects")
        .select("id, business_name, city")
        .in("id", pids.slice(i, i + 100));
      (data ?? []).forEach((p) => pmap.set(p.id, p as ProspectLite));
    }

    const { data: work, error: workErr } = await supabase
      .from("timesheet_entries")
      .select("*")
      .gte("work_date", firstDay)
      .lte("work_date", lastDay)
      .order("start_time", { ascending: true });
    if (workErr) console.error("Error loading other work:", workErr);

    setCalls(real);
    setVisits(vis);
    setLeadMap(map);
    setProspectMap(pmap);
    setEntries((work ?? []) as WorkEntry[]);
    setLoading(false);
  }, [role, canSeeAll, userId, monthKey]);

  useEffect(() => { load(); }, [load]);

  // Team member names and roles for the picker (admin/master).
  useEffect(() => {
    if (!canSeeAll) return;
    supabase.from("admin_whitelist").select("email, name, role").then(({ data }) => {
      setNames(new Map((data ?? []).map((r) => [r.email, r.name || r.email])));
      setRoles(new Map((data ?? []).map((r) => [r.email, r.role as string])));
    });
  }, [canSeeAll]);

  const members = useMemo(() => {
    const emails = new Set<string>([
      ...names.keys(),
      ...calls.map((c) => c.called_by_email).filter((e): e is string => !!e),
      ...visits.map((v) => v.executive_email).filter((e): e is string => !!e),
    ]);
    return [...emails].sort();
  }, [names, calls, visits]);

  const pick = canSeeAll && member;
  const shown = useMemo(() => (pick ? calls.filter((c) => c.called_by_email === member) : calls), [calls, member, pick]);
  const shownVisits = useMemo(() => (pick ? visits.filter((v) => v.executive_email === member) : visits), [visits, member, pick]);
  const shownWork = useMemo(() => (pick ? entries.filter((e) => e.user_email === member) : entries), [entries, member, pick]);

  // Whose role decides what is shown: own role, the picked member's, or both when viewing everyone.
  const viewRole: string | null = canSeeAll ? (member ? roles.get(member) ?? null : null) : role;
  const showCalls = viewRole !== "field_executive";
  const showVisits = viewRole !== "telecaller";

  // Per-day totals for the month. "Worked time" = first to last activity of the day, per person.
  const dayStats = useMemo(() => {
    const spans = new Map<string, { lo: number; hi: number }>(); // person|day
    const stats = new Map<string, DayStat>();
    const get = (d: string) => {
      let s = stats.get(d);
      if (!s) { s = { calls: 0, answered: 0, visits: 0, workMin: 0, activeMin: 0 }; stats.set(d, s); }
      return s;
    };
    const span = (who: string, d: string, a: number, b: number) => {
      const k = `${who}|${d}`;
      const v = spans.get(k);
      if (!v) spans.set(k, { lo: a, hi: b });
      else { v.lo = Math.min(v.lo, a); v.hi = Math.max(v.hi, b); }
    };
    shown.forEach((c) => {
      const t = new Date(c.created_at).getTime(), d = dayOf(t), s = get(d);
      s.calls++; if (c.outcome === "answered") s.answered++;
      span(c.called_by_email ?? "?", d, minOfDay(t), minOfDay(t));
    });
    shownVisits.forEach((v) => {
      const t = new Date(v.checked_in_at).getTime(), d = dayOf(t);
      get(d).visits++;
      span(v.executive_email ?? "?", d, minOfDay(t), minOfDay(t));
    });
    shownWork.forEach((w) => {
      const s = get(w.work_date), mins = minutesBetween(w.start_time, w.end_time);
      s.workMin += mins;
      span(w.user_email ?? "?", w.work_date, toMin(w.start_time), toMin(w.end_time));
    });
    spans.forEach((v, k) => { get(k.slice(k.indexOf("|") + 1)).activeMin += v.hi - v.lo; });
    // A logged block always counts, even if it is the only activity.
    stats.forEach((s) => { s.activeMin = Math.max(s.activeMin, s.workMin); });
    return stats;
  }, [shown, shownVisits, shownWork]);

  const month = useMemo(() => {
    const [y, m] = monthKey.split("-").map(Number);
    const n = new Date(y, m, 0).getDate();
    const todayStr = ymd(new Date());
    const days = Array.from({ length: n }, (_, i) => {
      const d = `${monthKey}-${pad(i + 1)}`;
      return { d, n: i + 1, dow: new Date(y, m - 1, i + 1).getDay(), s: dayStats.get(d), future: d > todayStr };
    });
    const worked = days.filter((x) => x.s && x.s.activeMin > 0);
    const total = worked.reduce((a, x) => a + (x.s?.activeMin ?? 0), 0);
    const weeks = new Map<string, { label: string; min: number; days: number }>();
    worked.forEach((x) => {
      const mon = monday(new Date(x.d + "T00:00:00"));
      const k = ymd(mon);
      const w = weeks.get(k) ?? { label: `${mon.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${addDays(mon, 6).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`, min: 0, days: 0 };
      w.min += x.s!.activeMin; w.days++;
      weeks.set(k, w);
    });
    const weekList = [...weeks].sort((a, b) => a[0].localeCompare(b[0])).map(([, w]) => w);
    return {
      days, total,
      daysWorked: worked.length,
      dailyAvg: worked.length ? total / worked.length : 0,
      weeklyAvg: weekList.length ? total / weekList.length : 0,
      weekList,
      max: Math.max(1, ...days.map((x) => x.s?.activeMin ?? 0)),
      calls: days.reduce((a, x) => a + (x.s?.calls ?? 0), 0),
      visits: days.reduce((a, x) => a + (x.s?.visits ?? 0), 0),
    };
  }, [dayStats, monthKey]);

  const dayCalls = useMemo(() => shown.filter((c) => dayOf(new Date(c.created_at).getTime()) === day), [shown, day]);
  const dayVisits = useMemo(() => shownVisits.filter((v) => dayOf(new Date(v.checked_in_at).getTime()) === day), [shownVisits, day]);
  const dayWork = useMemo(() => shownWork.filter((w) => w.work_date === day), [shownWork, day]);
  const ds = dayStats.get(day);

  // Calls, visits and other work merged into one timeline, grouped by the hour they started in.
  const hours = useMemo(() => {
    const items: Item[] = [
      ...dayCalls.map((call) => ({ kind: "call" as const, t: new Date(call.created_at).getTime(), call })),
      ...dayVisits.map((visit) => ({ kind: "visit" as const, t: new Date(visit.checked_in_at).getTime(), visit })),
      ...dayWork.map((entry) => ({ kind: "work" as const, t: new Date(`${entry.work_date}T${entry.start_time}`).getTime(), entry })),
    ].sort((a, b) => a.t - b.t);
    const groups = new Map<number, Item[]>();
    items.forEach((it) => {
      const h = new Date(it.t).getHours();
      groups.set(h, [...(groups.get(h) ?? []), it]);
    });
    return [...groups].sort((a, b) => a[0] - b[0]);
  }, [dayCalls, dayVisits, dayWork]);

  const addWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (workEnd <= workStart) return alert("End time must be after start time.");
    setSaving(true);
    const { error } = await supabase.from("timesheet_entries").insert({
      user_id: userId, user_email: email, work_date: day,
      start_time: workStart, end_time: workEnd, description: workText.trim(),
    });
    setSaving(false);
    if (error) {
      console.error("Error saving other work:", error);
      return alert("Could not save: " + error.message);
    }
    setWorkText("");
    setWorkStart(workEnd);
    setWorkEnd(plusHour(workEnd));
    load();
  };

  const removeWork = async (id: string) => {
    if (!confirm("Remove this entry?")) return;
    const { error } = await supabase.from("timesheet_entries").delete().eq("id", id);
    if (error) return alert("Could not remove: " + error.message);
    load();
  };

  // Per-person totals for the selected day, shown when viewing everyone.
  const perMember = useMemo(() => {
    const m = new Map<string, { calls: number; answered: number; visits: number }>();
    const row = (k: string) => m.get(k) ?? { calls: 0, answered: 0, visits: 0 };
    dayCalls.forEach((c) => {
      const k = c.called_by_email || "Unknown", v = row(k);
      v.calls++; if (c.outcome === "answered") v.answered++;
      m.set(k, v);
    });
    dayVisits.forEach((x) => {
      const k = x.executive_email || "Unknown", v = row(k);
      v.visits++;
      m.set(k, v);
    });
    return [...m].sort((a, b) => b[1].calls + b[1].visits - (a[1].calls + a[1].visits));
  }, [dayCalls, dayVisits]);

  if (roleLoading) return <BrandLoader fullScreen />;
  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg dark:bg-d-bg text-text dark:text-d-text p-6 text-center">
        Your account has no role assigned yet. Ask the master admin to add you.
      </div>
    );
  }

  const today = ymd(new Date());
  const shift = (n: number) => setDay(ymd(addDays(new Date(day + "T00:00:00"), n)));
  const shiftMonth = (n: number) => {
    const [y, m] = monthKey.split("-").map(Number);
    const first = new Date(y, m - 1 + n, 1);
    const last = new Date(y, m + n, 0);
    const t = new Date(today + "T00:00:00");
    setDay(ymd(first > t ? t : last > t ? t : new Date(y, m - 1 + n, Math.min(Number(day.slice(8)), last.getDate()))));
  };
  const label = (e: string | null) => (e ? names.get(e) || e : "Unknown");
  const monthLabel = new Date(monthKey + "-01T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const isCurrentMonth = monthKey === today.slice(0, 7);

  // Big numbers at the top of the day card depend on who is being viewed.
  const answered = dayCalls.filter((c) => c.outcome === "answered").length;
  const visitOk = dayVisits.filter((v) => v.outcome === "successful").length;
  const headline = showVisits && !showCalls
    ? { icon: MapPin, title: "Places visited", value: dayVisits.length }
    : { icon: Phone, title: "Calls made", value: dayCalls.length };
  const tiles: [string, string | number][] = showVisits && !showCalls
    ? [["Successful", visitOk], ["Rejected", dayVisits.filter((v) => v.outcome === "rejected").length], ["Pending", dayVisits.filter((v) => v.outcome === "pending").length]]
    : [["Answered", answered], ["Not connected", dayCalls.length - answered], ["Leads contacted", new Set(dayCalls.map((c) => c.lead_id)).size]];
  const extra: [string, string | number][] = [];
  if (showCalls && showVisits) extra.push(["Places visited", dayVisits.length]);
  const activeText = ds && ds.activeMin > 0 ? fmtDuration(ds.activeMin) : "-";

  return (
    <AdminLayout
      role={role}
      email={email}
      title="Timesheet"
      actions={
        <button onClick={load} className="p-2 rounded-lg border border-border dark:border-d-border" aria-label="Refresh">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      }
    >
      <SEO title="Timesheet - Neoplatron" noindex />
      <div className="space-y-4 md:space-y-6">
        <section className="flex flex-wrap items-center gap-2">
          <div className="flex items-center w-full sm:w-auto rounded-2xl bg-bg-light dark:bg-d-bg-light border border-border dark:border-d-border shadow-sm p-1">
            <button onClick={() => shift(-1)} className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-border/30 active:scale-95 transition" aria-label="Previous day">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => dateRef.current?.showPicker?.()}
              className="relative flex-1 sm:min-w-[220px] px-3 py-1 text-center rounded-xl hover:bg-border/30 transition"
            >
              <div className="text-sm font-semibold leading-tight">
                {day === today ? "Today" : new Date(day + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long" })}
              </div>
              <div className={`text-xs ${muted}`}>
                {new Date(day + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </div>
              <input
                ref={dateRef}
                type="date"
                value={day}
                max={today}
                onChange={(e) => e.target.value && setDay(e.target.value)}
                className="absolute bottom-0 left-1/2 w-0 h-0 opacity-0 pointer-events-none"
                tabIndex={-1}
                aria-label="Pick a date"
              />
            </button>
            <button onClick={() => shift(1)} disabled={day >= today} className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-border/30 active:scale-95 transition disabled:opacity-30" aria-label="Next day">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          {day !== today && (
            <button onClick={() => setDay(today)} className="px-3 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">Back to today</button>
          )}
          {canSeeAll && (
            <select className={`${input} w-full sm:w-auto sm:ml-auto rounded-xl`} value={member} onChange={(e) => setMember(e.target.value)} aria-label="Team member">
              <option value="">All team members</option>
              {members.map((e) => <option key={e} value={e}>{label(e)}</option>)}
            </select>
          )}
        </section>

        {/* Day summary */}
        <section className="rounded-3xl md:rounded-2xl bg-linear-to-br from-primary to-primary/80 text-white p-5 shadow-lg shadow-primary/20" aria-label="Day summary">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider opacity-80 flex items-center gap-1.5"><headline.icon className="w-3.5 h-3.5" />{headline.title}</div>
              <div className="text-5xl font-bold tabular-nums leading-none mt-1">{headline.value}</div>
            </div>
            <div className="text-right text-xs opacity-90 space-y-1">
              <div className="flex items-center justify-end gap-1.5"><Clock className="w-3.5 h-3.5" />Worked: {activeText}</div>
              <div className="flex items-center justify-end gap-1.5"><Briefcase className="w-3.5 h-3.5" />Other work: {ds?.workMin ? fmtDuration(ds.workMin) : "-"}</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-5">
            {tiles.map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white/15 px-3 py-2.5">
                <div className="text-xl font-bold tabular-nums">{v}</div>
                <div className="text-[11px] opacity-85 leading-tight">{k}</div>
              </div>
            ))}
          </div>
          {extra.length > 0 && (
            <div className="mt-2 grid grid-cols-3 gap-2">
              {extra.map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-white/15 px-3 py-2.5">
                  <div className="text-xl font-bold tabular-nums">{v}</div>
                  <div className="text-[11px] opacity-85 leading-tight">{k}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Month overview: totals, averages, and a bar per day (tap a day to open it) */}
        <section className={`${card} p-4 space-y-4`} aria-label="Month overview">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center"><CalendarDays className="w-4 h-4" /></span>
            <div className="font-semibold">Month overview</div>
            <div className="ml-auto flex items-center gap-1">
              <button onClick={() => shiftMonth(-1)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-border/30" aria-label="Previous month"><ChevronLeft className="w-4 h-4" /></button>
              <span className="text-sm font-medium min-w-[110px] text-center">{monthLabel}</span>
              <button onClick={() => shiftMonth(1)} disabled={isCurrentMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-border/30 disabled:opacity-30" aria-label="Next month"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {([
              ["Total worked", fmtDuration(month.total)],
              ["Days worked", month.daysWorked],
              ["Daily average", month.daysWorked ? fmtDuration(month.dailyAvg) : "-"],
              ["Weekly average", month.weekList.length ? fmtDuration(month.weeklyAvg) : "-"],
            ] as [string, string | number][]).map(([k, v]) => (
              <div key={k} className="rounded-xl border border-border dark:border-d-border bg-bg dark:bg-d-bg px-3 py-2.5">
                <div className="text-xl font-bold tabular-nums">{v}</div>
                <div className={`text-[11px] ${muted}`}>{k}</div>
              </div>
            ))}
          </div>
          <div className={`flex flex-wrap gap-x-4 gap-y-1 text-xs ${muted}`}>
            {showCalls && <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{month.calls} calls this month</span>}
            {showVisits && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{month.visits} places visited this month</span>}
            <span>Worked time = first to last activity of each day</span>
          </div>

          {month.weekList.length > 0 && (
            <div>
              <div className={`text-xs font-semibold uppercase tracking-wide ${muted} mb-1.5`}>By week</div>
              <div className="divide-y divide-border dark:divide-d-border text-sm">
                {month.weekList.map((w) => (
                  <div key={w.label} className="flex items-center gap-3 py-1.5">
                    <span className="flex-1">{w.label}</span>
                    <span className={`text-xs ${muted}`}>{w.days} day{w.days === 1 ? "" : "s"}</span>
                    <span className="w-16 text-right font-semibold tabular-nums">{fmtDuration(w.min)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className={`text-xs font-semibold uppercase tracking-wide ${muted} mb-1.5`}>By day</div>
            <div className="max-h-80 overflow-y-auto -mx-1 px-1 space-y-0.5">
              {month.days.filter((x) => !x.future).map((x) => {
                const m = x.s?.activeMin ?? 0;
                const sel = x.d === day;
                return (
                  <button
                    key={x.d}
                    onClick={() => setDay(x.d)}
                    aria-current={sel ? "date" : undefined}
                    className={`w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${sel ? "bg-primary/10 ring-1 ring-primary/40" : "hover:bg-border/30"}`}
                  >
                    <span className="w-14 shrink-0 tabular-nums">
                      <span className="font-semibold">{x.n}</span>{" "}
                      <span className={`text-xs ${muted}`}>{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][x.dow]}</span>
                    </span>
                    <span className="flex-1 h-2 rounded-full bg-border/40 dark:bg-d-border/60 overflow-hidden" aria-hidden="true">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${(m / month.max) * 100}%` }} />
                    </span>
                    <span className={`shrink-0 text-xs ${muted} hidden sm:inline w-28 text-right`}>
                      {x.s ? [showCalls && x.s.calls ? `${x.s.calls} calls` : "", showVisits && x.s.visits ? `${x.s.visits} visits` : ""].filter(Boolean).join(" · ") : ""}
                    </span>
                    <span className="shrink-0 w-16 text-right font-semibold tabular-nums">{m ? fmtDuration(m) : <span className={muted}>off</span>}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {canSeeAll && !member && perMember.length > 0 && (
          <section className={`${card} p-3`}>
            <div className={`text-xs font-semibold uppercase tracking-wide ${muted} mb-2`}>By team member · this day</div>
            <div className="divide-y divide-border dark:divide-d-border">
              {perMember.map(([e, v]) => (
                <button key={e} onClick={() => setMember(e)} className="w-full flex items-center gap-3 py-2 text-left text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium">{label(e)}</span>
                  {v.calls > 0 && <span className={`shrink-0 ${muted}`}>{v.answered} answered</span>}
                  {v.calls > 0 && <span className="shrink-0 font-bold tabular-nums w-16 text-right">{v.calls} calls</span>}
                  {v.visits > 0 && <span className="shrink-0 font-bold tabular-nums w-20 text-right">{v.visits} visit{v.visits === 1 ? "" : "s"}</span>}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Log work that isn't a lead call or visit (meetings, follow-up messages, office work...) */}
        {!showWork ? (
          <button
            onClick={() => setShowWork(true)}
            className="w-full flex items-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-left active:scale-[0.99] transition"
          >
            <span className="w-9 h-9 shrink-0 rounded-full bg-primary text-white flex items-center justify-center"><Plus className="w-5 h-5" /></span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-primary">Add other work</span>
              <span className={`block text-xs ${muted}`}>Meetings, WhatsApp follow-ups, office tasks</span>
            </span>
          </button>
        ) : (
          <form onSubmit={addWork} className={`${card} shadow-sm p-4 space-y-4`}>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Briefcase className="w-4 h-4" /></span>
              <span className="font-semibold">Add other work</span>
              <button type="button" onClick={() => setShowWork(false)} className={`ml-auto p-1.5 rounded-full hover:bg-border/30 ${muted}`} aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className={fieldLabel}>From</div>
                <TimePicker12 value={workStart} onChange={setWorkStart} label="From" />
              </div>
              <div>
                <div className={fieldLabel}>To</div>
                <TimePicker12 value={workEnd} onChange={setWorkEnd} label="To" />
              </div>
            </div>
            <div>
              <div className={fieldLabel}>What did you do?</div>
              <textarea
                className={`${input} w-full rounded-xl resize-none`}
                rows={2}
                placeholder="e.g. WhatsApp follow-ups, team meeting"
                value={workText}
                onChange={(e) => setWorkText(e.target.value)}
                required
                maxLength={500}
              />
            </div>
            <button type="submit" disabled={saving || !workText.trim()} className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold shadow-sm active:scale-[0.98] transition disabled:opacity-50">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}Save entry
            </button>
          </form>
        )}

        {loading ? (
          <BrandLoader text="Loading timesheet..." />
        ) : hours.length === 0 ? (
          <div className="py-12 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3"><Clock className="w-7 h-7" /></div>
            <div className="font-semibold">Nothing logged this day</div>
            <div className={`text-sm ${muted} mt-1 max-w-xs`}>Calls and field visits appear here automatically. Add anything else with "Add other work".</div>
          </div>
        ) : (
          hours.map(([h, items]) => {
            const nCalls = items.filter((i) => i.kind === "call").length;
            const nVisits = items.filter((i) => i.kind === "visit").length;
            const nWork = items.length - nCalls - nVisits;
            return (
              <section key={h} className="space-y-2.5">
                <div className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wide ${muted}`}>
                  <span className="text-text dark:text-d-text">{hourLabel(h)}</span>
                  <span className="h-px flex-1 bg-border dark:bg-d-border" />
                  <span>{[nCalls ? `${nCalls} call${nCalls === 1 ? "" : "s"}` : "", nVisits ? `${nVisits} visit${nVisits === 1 ? "" : "s"}` : "", nWork ? `${nWork} other` : ""].filter(Boolean).join(" · ")}</span>
                </div>
                {items.map((it) => {
                  if (it.kind === "work") {
                    const w = it.entry;
                    return (
                      <div key={w.id} className="flex gap-3 rounded-2xl md:rounded-xl border border-sky-500/30 bg-sky-500/5 p-3">
                        <div className="shrink-0 w-16 text-sm font-semibold tabular-nums pt-0.5">{clock(w.start_time)}</div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="px-2 py-0.5 text-[11px] font-medium rounded-full border border-sky-500/30 bg-sky-500/10 text-sky-600">Other work</span>
                            <span className={`text-xs ${muted}`}>until {clock(w.end_time)} · {fmtDuration(minutesBetween(w.start_time, w.end_time))}</span>
                          </div>
                          <div className="text-sm break-words">{w.description}</div>
                          {canSeeAll && !member && <div className={`text-[11px] ${muted}`}>by {label(w.user_email)}</div>}
                        </div>
                        {w.user_id === userId && (
                          <button onClick={() => removeWork(w.id)} className={`shrink-0 self-start p-1.5 ${muted} hover:text-red-500`} aria-label="Remove entry">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  }
                  if (it.kind === "visit") {
                    const v = it.visit;
                    const p = prospectMap.get(v.prospect_id);
                    return (
                      <div key={v.id} className="flex gap-3 rounded-2xl md:rounded-xl border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light p-3 shadow-sm md:shadow-none">
                        <div className="shrink-0 w-16 text-sm font-semibold tabular-nums pt-0.5">{time(v.checked_in_at)}</div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                            <span className="font-semibold truncate">{p?.business_name ?? "Deleted prospect"}</span>
                            <span className={`px-2 py-0.5 text-[11px] font-medium rounded-full border ${VISIT_CLS[v.outcome]}`}>{v.outcome[0].toUpperCase() + v.outcome.slice(1)}</span>
                          </div>
                          {p?.city && <div className={`text-xs ${muted}`}>{p.city}</div>}
                          {v.summary && <div className="text-sm break-words">{v.summary}</div>}
                          {canSeeAll && !member && <div className={`text-[11px] ${muted}`}>by {label(v.executive_email)}</div>}
                        </div>
                      </div>
                    );
                  }
                  const c = it.call;
                  const l = leadMap.get(c.lead_id);
                  return (
                    <div key={c.id} className="flex gap-3 rounded-2xl md:rounded-xl border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light p-3 shadow-sm md:shadow-none">
                      <div className="shrink-0 w-16 text-sm font-semibold tabular-nums pt-0.5">{time(c.created_at)}</div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-semibold truncate">{l?.full_name ?? "Deleted lead"}</span>
                          <span className={`px-2 py-0.5 text-[11px] font-medium rounded-full border ${OUTCOME_CLS[c.outcome]}`}>{OUTCOME_LABEL[c.outcome]}</span>
                          {l && <span className={`px-2 py-0.5 text-[11px] rounded-full border ${STATUS_META[l.status].cls}`}>{STATUS_META[l.status].label}</span>}
                        </div>
                        {l && (
                          <div className={`text-xs ${muted}`}>
                            {[l.mobile, [l.city, l.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
                          </div>
                        )}
                        {c.summary && <div className="text-sm break-words">{c.summary}</div>}
                        {canSeeAll && !member && <div className={`text-[11px] ${muted}`}>by {label(c.called_by_email)}</div>}
                      </div>
                    </div>
                  );
                })}
              </section>
            );
          })
        )}
      </div>
    </AdminLayout>
  );
}
