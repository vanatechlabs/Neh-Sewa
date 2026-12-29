import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ExternalLink, HandCoins, LogOut, Newspaper } from "lucide-react";
import { api, ApiError, message, signedOut, website } from "./api";
import { BlogEditor } from "./BlogEditor";
import { BlogPage } from "./BlogPage";
import { DonationsPage } from "./DonationsPage";
import { address, mayLeave } from "./unsaved";

/** The part of the address after "#/", such as "blog/new". */
function useRoute(): string {
  const [route, setRoute] = useState(() => location.hash.slice(2));
  useEffect(() => {
    const change = () => {
      if (location.hash === address.current) return;
      if (!mayLeave()) {
        history.replaceState(null, "", address.current || "#/");
        return;
      }
      address.current = location.hash;
      setRoute(location.hash.slice(2));
      scrollTo(0, 0);
    };
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  return route;
}

function SignIn({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/login", "POST", Object.fromEntries(new FormData(e.currentTarget)));
      onDone();
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  };
  return (
    <main className="signin">
      <form className="card" onSubmit={submit}>
        <img src="/logo.png" alt="" width={64} height={64} />
        <div>
          <h1>Neh Sewa admin</h1>
          <p className="hint">Sign in to see donations and write articles.</p>
        </div>
        <label className="field">
          Email
          <input name="email" type="email" autoComplete="username" required autoFocus />
        </label>
        <label className="field">
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

export function App() {
  const [email, setEmail] = useState<string | null>();
  const [error, setError] = useState("");
  const [section, id] = useRoute().split("/");

  const load = useCallback(() => {
    setError("");
    api<{ email: string }>("/me")
      .then((me) => setEmail(me.email))
      .catch((err) => (err instanceof ApiError && err.status === 401 ? setEmail(null) : setError(message(err))));
  }, []);
  useEffect(() => {
    load();
    const out = () => setEmail(null);
    addEventListener("signed-out", out);
    return () => removeEventListener("signed-out", out);
  }, [load]);

  if (error) {
    return (
      <main className="signin">
        <div className="card">
          <p className="error">{error}</p>
          <button className="button" onClick={load}>
            Try again
          </button>
        </div>
      </main>
    );
  }
  if (email === undefined) return <p className="loading">Loading…</p>;
  if (email === null) return <SignIn onDone={load} />;

  const signOut = () => {
    if (!mayLeave()) return;
    api("/logout", "POST")
      .then(signedOut)
      .catch((err) => alert(message(err)));
  };
  const isBlog = section === "blog";

  return (
    <div className="shell">
      <aside className="side">
        <a className="brand" href="#/donations">
          <img src="/logo.png" alt="" width={38} height={38} />
          Neh Sewa
        </a>
        <nav>
          <a href="#/donations" aria-current={isBlog ? undefined : "page"}>
            <HandCoins size={19} aria-hidden="true" /> Donations
          </a>
          <a href="#/blog" aria-current={isBlog ? "page" : undefined}>
            <Newspaper size={19} aria-hidden="true" /> Blog
          </a>
        </nav>
        <div className="account">
          <a href={website} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} aria-hidden="true" /> <span>Open website</span>
          </a>
          <button onClick={signOut} title={email}>
            <LogOut size={16} aria-hidden="true" /> <span>Sign out</span>
          </button>
        </div>
      </aside>
      <main>{isBlog ? id ? <BlogEditor key={id} id={id} /> : <BlogPage /> : <DonationsPage />}</main>
    </div>
  );
}
