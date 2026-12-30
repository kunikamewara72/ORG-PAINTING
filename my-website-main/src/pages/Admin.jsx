import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/Logo";
import { adminLogin, getVendorApplications, setVendorApplicationStatus } from "@/lib/vendor";
import "./admin.css";

const TOKEN_KEY = "rachivyora-admin-token";

export function AdminPage({ onNavigate }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async (authToken = token) => {
    if (!authToken) return;
    setBusy(true);
    setError("");
    try {
      setRows(await getVendorApplications(authToken));
    } catch (failure) {
      if (failure.status === 401) { sessionStorage.removeItem(TOKEN_KEY); setToken(""); }
      setError(failure.message || "Could not load vendor applications.");
    } finally { setBusy(false); }
  }, [token]);

  useEffect(() => { if (token) load(token); }, [token, load]);

  const signIn = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await adminLogin(email, password);
      sessionStorage.setItem(TOKEN_KEY, result.access_token);
      setToken(result.access_token); setPassword(""); await load(result.access_token);
    } catch (failure) { setError(failure.message || "Sign-in failed."); }
    finally { setBusy(false); }
  };

  const review = async (row, status) => {
    setBusy(true); setError(""); setMessage("");
    try { await setVendorApplicationStatus(token, row.id, status); setRows((items) => items.map((item) => item.id === row.id ? { ...item, status } : item)); setMessage(`Application marked ${status}.`); }
    catch (failure) { setError(failure.message || "Could not update this application."); }
    finally { setBusy(false); }
  };

  const signOut = () => { sessionStorage.removeItem(TOKEN_KEY); setToken(""); setRows([]); setError(""); setMessage(""); };

  return <main className="admin-page"><section className="admin-brand-panel"><BrandLogo light href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }} /><div className="admin-brand-copy"><p className="eyebrow">THE WORK BEHIND THE WORK</p><h1>A considered<br />view of <em>everything.</em></h1><p>Rachivyora administration</p></div><span className="admin-brand-mark">R.</span><button className="admin-return" onClick={() => onNavigate("/")}><ArrowLeft size={14} /> Back to gallery</button></section><section className="admin-panel">{!token ? <div className="admin-login-inner"><p className="eyebrow">PRIVATE ACCESS / ADMIN</p><h2>Welcome<br /><em>back.</em></h2><p>Sign in to review artist introductions.</p><form onSubmit={signIn}><label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><button className="admin-submit" type="submit" disabled={busy}>{busy ? "Signing in…" : "Enter the studio"} <ArrowUpRight size={15} /></button>{error && <p className="admin-error" role="alert">{error}</p>}</form><p className="admin-security"><ShieldCheck size={14} /> Individual administrator access</p></div> : <div className="admin-app-inner"><div className="admin-heading"><div><p className="eyebrow">VENDOR RELATIONS / PRIVATE VIEW</p><h2>Artist <em>introductions.</em></h2></div><div className="admin-actions"><button type="button" onClick={() => load()} disabled={busy}><RefreshCw size={15} /> Refresh</button><button type="button" onClick={signOut}><LogOut size={15} /> Sign out</button></div></div><p className="admin-list-summary">{rows.length} {rows.length === 1 ? "introduction" : "introductions"} · newest first</p>{message && <p className="admin-success" role="status"><Check size={15} /> {message}</p>}{error && <p className="admin-error" role="alert">{error}</p>}{busy && !rows.length ? <p className="admin-empty">Loading applications…</p> : !rows.length ? <div className="admin-empty">No artist introductions yet.</div> : <div className="admin-application-list">{rows.map((row) => <article className="admin-application" key={row.id}><div className="admin-application-head"><div><p className="eyebrow">{row.medium} · {row.location}</p><h3>{row.name}</h3></div><span className={`admin-status status-${row.status}`}>{row.status}</span></div><div className="admin-application-contact"><a href={`mailto:${row.email}`}>{row.email}</a><a href={`tel:${row.phone}`}>{row.phone}</a>{row.portfolio_url && <a href={row.portfolio_url} target="_blank" rel="noreferrer">Portfolio <ArrowUpRight size={13} /></a>}</div><p className="admin-biography">{row.biography}</p><p className="admin-submitted">Received {new Date(row.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p><div className="admin-review-actions"><button type="button" disabled={busy || row.status === "approved"} onClick={() => review(row, "approved")}>Approve</button><button type="button" disabled={busy || row.status === "rejected"} onClick={() => review(row, "rejected")}>Decline</button>{row.status !== "pending" && <button type="button" disabled={busy} onClick={() => review(row, "pending")}>Return to pending</button>}</div></article>)}</div>}</div>}</section></main>;
}
