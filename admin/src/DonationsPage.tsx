import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CalendarDays, Clock, Download, HandCoins, IndianRupee, Plus, Search, Users } from "lucide-react";
import { AddDonation } from "./AddDonation";
import { api, causes, day, fileUrl, lastSeen, message, rupees, today } from "./api";
import { DonationPanel, type Donation } from "./DonationPanel";

interface Stats {
  verified: number;
  verifiedCount: number;
  pending: number;
  pendingCount: number;
  donors: number;
}
interface AllStats {
  all: Stats;
  month: Stats;
  shown: Stats;
}
interface Result {
  total: number;
  pages: number;
  rows: Donation[];
}

export const statusLabels: Record<string, string> = {
  pending: "To check",
  verified: "Received",
  rejected: "Not received",
};
const noFilters = { status: "", q: "", cause: "", from: "", to: "" };
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** What the donation was for, in a few words. */
export const itemsText = ({ data: d }: Donation) =>
  d.items.map((i) => `${i.name} × ${i.qty}`).join(", ") || causes[d.cause] || "";

export function DonationsPage() {
  const last = lastSeen.donations as { result: Result; stats: AllStats } | undefined;
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(last?.result);
  const [stats, setStats] = useState(last?.stats);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [openId, setOpenId] = useState("");
  const [adding, setAdding] = useState(false);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  const set = (change: Partial<typeof noFilters>) => {
    setFilters({ ...filters, ...change });
    setPage(1);
  };
  const filtered = Object.values(filters).some(Boolean);
  const open = result?.rows.find((row) => row.id === openId);

  useEffect(() => {
    let current = true;
    const query = new URLSearchParams(filters);
    const load = async () => {
      try {
        const [list, all, month, shown] = await Promise.all([
          api<Result>(`/submissions/donation?${query}&page=${page}`),
          api<Stats>("/donations/stats"),
          api<Stats>(`/donations/stats?from=${today().slice(0, 8)}01`),
          api<Stats>(`/donations/stats?${query}`),
        ]);
        if (!current) return;
        setResult(list);
        setStats({ all, month, shown });
        if (page === 1 && !Object.values(filters).some(Boolean)) {
          lastSeen.donations = { result: list, stats: { all, month, shown } };
        }
        setError("");
        if (page > list.pages) setPage(list.pages);
      } catch (err) {
        if (current) setError(message(err));
      }
    };
    const timer = setTimeout(load, filters.q ? 250 : 0);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [filters, page, version]);

  return (
    <>
      <header className="title">
        <div>
          <h1>Donations</h1>
          <p className="hint">Everyone who has given, how much, and what it was for.</p>
        </div>
        <div className="actions">
          {Boolean(result?.total) && (
            <a className="button" href={fileUrl(`/api/admin/donations/export?${new URLSearchParams(filters)}`)}>
              <Download size={17} aria-hidden="true" /> Download for Excel
            </a>
          )}
          <button className="button primary" onClick={() => setAdding(true)}>
            <Plus size={18} aria-hidden="true" /> Add donation
          </button>
        </div>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {stats && (
        <div className="stats">
          <div className="card">
            <IndianRupee aria-hidden="true" />
            <span>Total received</span>
            <strong>{rupees(stats.all.verified)}</strong>
            <small>{count(stats.all.verifiedCount, "donation")}</small>
          </div>
          <div className="card">
            <CalendarDays aria-hidden="true" />
            <span>This month</span>
            <strong>{rupees(stats.month.verified)}</strong>
            <small>{count(stats.month.verifiedCount, "donation")}</small>
          </div>
          <div className="card">
            <Users aria-hidden="true" />
            <span>Donors</span>
            <strong>{stats.all.donors}</strong>
            <small>people who have given</small>
          </div>
          <button
            className={stats.all.pendingCount ? "card attention" : "card"}
            onClick={() => {
              setFilters({ ...noFilters, status: "pending" });
              setPage(1);
            }}
          >
            <Clock aria-hidden="true" />
            <span>To check</span>
            <strong>{stats.all.pendingCount}</strong>
            <small>{rupees(stats.all.pending)} not confirmed yet</small>
          </button>
        </div>
      )}

      {result && !result.total && !filtered ? (
        <div className="empty">
          <HandCoins size={44} strokeWidth={1.4} aria-hidden="true" />
          <h2>No donations yet</h2>
          <p>
            When someone pays and sends the form on the website&apos;s Donate page, their name, phone, amount and payment
            number appear here. For cash or money sent to you directly, add the donation yourself.
          </p>
          <button className="button primary" onClick={() => setAdding(true)}>
            <Plus size={18} aria-hidden="true" /> Add donation
          </button>
        </div>
      ) : (
        result && (
          <section className="card list">
            <div className="toolbar">
              <div className="tabs" role="group" aria-label="Status">
                {["", "pending", "verified", "rejected"].map((s) => (
                  <button key={s} aria-pressed={filters.status === s} onClick={() => set({ status: s })}>
                    {statusLabels[s] ?? "All"}
                  </button>
                ))}
              </div>
              <div className="search">
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search donations"
                  placeholder="Name, phone, city or UTR"
                  value={filters.q}
                  onChange={(e) => set({ q: e.target.value })}
                />
              </div>
              <select aria-label="Sewa" value={filters.cause} onChange={(e) => set({ cause: e.target.value })}>
                <option value="">Every sewa</option>
                {Object.entries(causes).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
              <div className="dates">
                <label className="date">
                  From
                  <input type="date" value={filters.from} max={filters.to} onChange={(e) => set({ from: e.target.value })} />
                </label>
                <label className="date">
                  To
                  <input type="date" value={filters.to} min={filters.from} onChange={(e) => set({ to: e.target.value })} />
                </label>
              </div>
            </div>
            {filtered && stats && (
              <p className="found">
                <span>
                  {count(result.total, "donation")} found · {rupees(stats.shown.verified)} received
                </span>
                <button className="link" onClick={() => set(noFilters)}>
                  Clear filters
                </button>
              </p>
            )}
            {result.rows.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Donor</th>
                    <th>For</th>
                    <th>Payment</th>
                    <th className="num">Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row.id} onClick={() => setOpenId(row.id)}>
                      <td className="when">{day(row.createdAt)}</td>
                      <td className="who">
                        <button className="link">{row.data.name}</button>
                        <small>{[row.data.phone, row.data.city].filter(Boolean).join(" · ")}</small>
                      </td>
                      <td className="what">
                        <span>{itemsText(row)}</span>
                      </td>
                      <td className="utr">
                        {row.data.utr || (row.data.method === "bank" ? "Bank transfer" : row.data.method === "cash" ? "Cash" : "UPI")}
                        {row.duplicateUtr && (
                          <span className="repeat">
                            <AlertTriangle size={13} aria-hidden="true" /> Sent twice
                          </span>
                        )}
                      </td>
                      <td className="num amount">{rupees(row.data.total)}</td>
                      <td className="state">
                        <span className="badge" data-status={row.status}>
                          {statusLabels[row.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="none">No donation matches these filters.</p>
            )}
            {result.pages > 1 && (
              <div className="pager">
                <button className="button small" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Newer
                </button>
                Page {page} of {result.pages}
                <button className="button small" disabled={page >= result.pages} onClick={() => setPage(page + 1)}>
                  Older
                </button>
              </div>
            )}
          </section>
        )
      )}

      {open && <DonationPanel key={open.id} donation={open} reload={reload} onClose={() => setOpenId("")} />}
      {adding && <AddDonation reload={reload} onClose={() => setAdding(false)} />}
    </>
  );
}
