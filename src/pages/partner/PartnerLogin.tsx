import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Handshake, Loader2, Lock } from "lucide-react";
import SEO from "../../components/SEO";
import { supabase } from "../../integrations/supabase/client";
import { TYPE_META, type PartnerType } from "../../components/partners/partnerTypes";
import { input, primaryBtn } from "../../components/partners/ui";

export default function PartnerLogin({ portal }: { portal: PartnerType }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/${portal}/reset-password`,
        });
        if (err) throw err;
        setMessage("If that email has a partner login, a reset link is on its way.");
        setMode("login");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) throw err;
        navigate(from?.startsWith(`/${portal}`) ? from : `/${portal}/dashboard`, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg dark:bg-d-bg flex items-center justify-center p-4">
      <SEO title={`${TYPE_META[portal].label} Login - Neoplatron`} noindex />
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Handshake className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-title text-3xl font-bold text-text dark:text-d-text mb-2">{TYPE_META[portal].label} Portal</h1>
          <p className="text-text-muted dark:text-d-text-muted">{mode === "forgot" ? "Reset your password" : "Sign in with the details Neoplatron gave you"}</p>
        </div>
        <form onSubmit={submit} className="bg-bg-light dark:bg-d-bg-light p-8 rounded-2xl border-2 border-border dark:border-d-border shadow-xl space-y-4">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3 text-red-600 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span>
            </div>
          )}
          {message && <div className="p-3 rounded-lg border border-green-300 bg-green-50 dark:bg-green-900/20 text-sm text-green-700 dark:text-green-400">{message}</div>}
          <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          {mode === "login" && (
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input className={`${input} pl-9 pr-10`} type={show ? "text" : "password"} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" aria-label="Show password">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          )}
          <button type="submit" disabled={busy} className={`${primaryBtn} w-full`}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === "forgot" ? "Send reset link" : "Sign in"}
          </button>
          <button type="button" onClick={() => { setMode(mode === "login" ? "forgot" : "login"); setError(""); }} className="w-full text-sm text-primary hover:underline">
            {mode === "login" ? "Forgot password?" : "Back to sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
