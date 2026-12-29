import { useEffect, useState } from "react";
import { Check, Mail, MessageCircle, Phone, Trash2, X } from "lucide-react";
import { api, causes, day, fileUrl, message, rupees } from "./api";
import { statusLabels } from "./DonationsPage";
import { Modal } from "./Modal";

export interface Donation {
  id: string;
  status: string;
  note: string;
  createdAt: string;
  hasScreenshot: boolean;
  duplicateUtr: boolean;
  data: {
    name: string;
    phone: string;
    email: string;
    city: string;
    message: string;
    cause: string;
    items: { name: string; qty: number; price: number }[];
    extra: number;
    total: number;
    utr: string;
    ref: string;
    method?: "cash" | "upi" | "bank";
    anonymous: boolean;
    manual?: boolean;
  };
}
interface Past {
  id: string;
  status: string;
  createdAt: string;
  total: number;
}
const methods = { cash: "Cash", upi: "UPI", bank: "Bank transfer" };

/** Everything about one donation. */
export function DonationPanel({
  donation: { id, status, note: savedNote, data: d, ...row },
  reload,
  onClose,
}: {
  donation: Donation;
  reload: () => void;
  onClose: () => void;
}) {
  const [note, setNote] = useState(savedNote);
  const [error, setError] = useState("");
  const [past, setPast] = useState<Past[]>([]);

  useEffect(() => {
    if (!d.phone) return;
    let current = true;
    api<Past[]>(`/donations/donor/${d.phone}`).then(
      (rows) => current && setPast(rows.filter((r) => r.id !== id)),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [d.phone, id]);

  const run = async (work: Promise<unknown>) => {
    setError("");
    try {
      await work;
      reload();
      return true;
    } catch (err) {
      setError(message(err));
      return false;
    }
  };
  const save = (change: { status?: string; note?: string }) => run(api(`/submissions/${id}`, "PATCH", change));
  const close = async () => {
    if (note.trim() === savedNote || (await save({ note }))) onClose();
  };
  const remove = async () => {
    if (!confirm(`Delete this donation from ${d.name}? This cannot be undone.`)) return;
    if (await run(api(`/submissions/${id}`, "DELETE"))) onClose();
  };
  const screenshot = fileUrl(`/api/admin/submissions/${id}/screenshot`);

  return (
    <Modal title={d.name} onClose={close} side>
      <div className="sum">
        <strong>{rupees(d.total)}</strong>
        <span className="badge" data-status={status}>
          {statusLabels[status]}
        </span>
      </div>

      {row.duplicateUtr && (
        <p className="warning">This UTR was sent more than once. Count the payment only once.</p>
      )}
      {!d.manual && status === "pending" && (
        <p className="hint">Find this UTR in your bank or UPI app, then mark it below.</p>
      )}
      <div className="actions">
        {status !== "verified" && (
          <button className="button good" onClick={() => save({ status: "verified" })}>
            <Check size={17} aria-hidden="true" /> Money received
          </button>
        )}
        {status !== "rejected" && (
          <button className="button" onClick={() => save({ status: "rejected" })}>
            <X size={17} aria-hidden="true" /> Not received
          </button>
        )}
        {status !== "pending" && (
          <button className="button" onClick={() => save({ status: "pending" })}>
            Check later
          </button>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <dl>
        <dt>Date</dt>
        <dd>
          {day(row.createdAt)}
          {!d.manual &&
            `, ${new Date(row.createdAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}`}
        </dd>
        <dt>Phone</dt>
        <dd>{d.phone || "Not given"}</dd>
        {d.email && (
          <>
            <dt>Email</dt>
            <dd>{d.email}</dd>
          </>
        )}
        <dt>City</dt>
        <dd>{d.city || "Not given"}</dd>
        <dt>Paid by</dt>
        <dd>{methods[d.method ?? "upi"]}</dd>
        {d.utr && (
          <>
            <dt>UTR</dt>
            <dd>
              <code>{d.utr}</code>
            </dd>
          </>
        )}
        {d.ref && (
          <>
            <dt>Reference</dt>
            <dd>{d.ref}</dd>
          </>
        )}
        <dt>Sewa</dt>
        <dd>{causes[d.cause] ?? "General"}</dd>
        <dt>Added</dt>
        <dd>{d.manual ? "By you" : "From the website"}</dd>
      </dl>
      {d.anonymous && <p className="warning">This donor asked to keep their name private.</p>}

      {d.items.length > 0 && (
        <ul className="lines">
          {d.items.map((item) => (
            <li key={item.name}>
              <span>
                {item.name} × {item.qty}
              </span>
              <span>{rupees(item.price * item.qty)}</span>
            </li>
          ))}
          {d.extra > 0 && (
            <li>
              <span>Extra amount</span>
              <span>{rupees(d.extra)}</span>
            </li>
          )}
        </ul>
      )}
      {d.message && <blockquote>{d.message}</blockquote>}

      {(d.phone || d.email) && (
        <div className="actions">
          {d.phone && (
            <>
              <a className="button small" href={`https://wa.me/91${d.phone}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} aria-hidden="true" /> WhatsApp
              </a>
              <a className="button small" href={`tel:+91${d.phone}`}>
                <Phone size={16} aria-hidden="true" /> Call
              </a>
            </>
          )}
          {d.email && (
            <a className="button small" href={`mailto:${d.email}`}>
              <Mail size={16} aria-hidden="true" /> Email
            </a>
          )}
        </div>
      )}

      {row.hasScreenshot && (
        <a className="screenshot" href={screenshot} target="_blank" rel="noopener noreferrer">
          <span className="label">Payment screenshot</span>
          <img src={screenshot} alt="Payment screenshot sent by the donor" />
        </a>
      )}

      {past.length > 0 && (
        <div>
          <p className="label">Also given from this phone number</p>
          <ul className="lines">
            {past.map((p) => (
              <li key={p.id}>
                <span>
                  {day(p.createdAt)} · {statusLabels[p.status]}
                </span>
                <span>{rupees(p.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="field">
        Your private note
        <textarea
          rows={3}
          maxLength={1000}
          placeholder="Only you can see this"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="actions end">
        <button className="button small danger" onClick={remove}>
          <Trash2 size={15} aria-hidden="true" /> Delete
        </button>
        <button className="button primary" onClick={close}>
          Done
        </button>
      </div>
    </Modal>
  );
}
