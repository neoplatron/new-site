import { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { copyText, generateTempPassword, invokeCreateLogin } from "../../utils/credentials";
import { portalBase, type PartnerRow } from "./partnerTypes";
import { errMsg, ghostBtn, input, label, primaryBtn } from "./ui";

// Creates or resets the partner's portal login. No email is sent: the admin shares the details.
export default function PartnerLoginPanel({ partner, onChanged }: { partner: PartnerRow; onChanged: () => void }) {
  const [email, setEmail] = useState(partner.login_email ?? partner.email ?? "");
  const [password, setPassword] = useState(generateTempPassword);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ email: string; password: string; existing: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}${portalBase(partner.type)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const em = email.trim().toLowerCase();
      const { existing } = await invokeCreateLogin({ partner_id: partner.id, email: em, password });
      setDone({ email: em, password, existing });
      setPassword(generateTempPassword());
      onChanged();
    } catch (err) {
      alert("Failed to create login: " + errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!done) return;
    const ok = await copyText(`Login: ${url}\nEmail: ${done.email}\nTemporary password: ${done.password}`);
    if (!ok) return alert("Could not copy automatically. Please copy the details by hand.");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 max-w-md">
      <p className="text-sm text-text-muted dark:text-d-text-muted">
        Portal address: <span className="font-mono text-text dark:text-d-text break-all">{url}</span>
      </p>
      {partner.user_id ? (
        <p className="text-sm">Login exists for <b>{partner.login_email}</b>. Submitting below resets its password.</p>
      ) : (
        <p className="text-sm">This partner has no login yet.</p>
      )}
      {done && (
        <div className="p-3 rounded-lg border border-green-300 bg-green-50 dark:bg-green-900/20 text-sm space-y-1">
          <div className="font-semibold text-green-700 dark:text-green-400">{done.existing ? "Password reset." : "Login created."} Share these details:</div>
          <div className="font-mono break-all">{done.email}</div>
          <div className="font-mono break-all">{done.password}</div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={copy} className="font-medium text-primary hover:underline">{copied ? "Copied!" : "Copy"}</button>
            <button type="button" onClick={() => setDone(null)} className="text-text-muted hover:underline">Dismiss</button>
          </div>
          <div className="text-xs text-text-muted">Shown only once. They must set a new password on first login.</div>
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className={label}>Login email</label>
          <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className={label}>Temporary password</label>
          <div className="flex gap-2">
            <input className={`${input} font-mono`} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="off" />
            <button type="button" className={ghostBtn} onClick={() => setPassword(generateTempPassword())} title="Generate another"><RefreshCw className="w-4 h-4" /></button>
          </div>
        </div>
        <button type="submit" disabled={busy} className={primaryBtn}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : partner.user_id ? "Reset password" : "Create login"}
        </button>
      </form>
    </div>
  );
}
