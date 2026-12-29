import { useState, type FormEvent } from "react";
import { api, ApiError, causes, message, today } from "./api";
import { Modal } from "./Modal";

/** For cash, bank transfers, and UPI payments that did not come through the website form. */
export function AddDonation({ reload, onClose }: { reload: () => void; onClose: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { total, ...rest } = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      await api("/donations", "POST", { ...rest, total: total ? Number(total) : undefined });
      reload();
      onClose();
    } catch (err) {
      const fields = err instanceof ApiError ? err.fields : {};
      setErrors(Object.keys(fields).length ? fields : { form: message(err) });
      setBusy(false);
    }
  };
  const problem = (key: string) => errors[key] && <span className="error">{errors[key]}</span>;
  return (
    <Modal title="Add donation" onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <p className="hint">For cash, or money sent to you without using the website form. It is counted as received.</p>
        <div className="two">
          <label className="field">
            Name
            <input name="name" maxLength={80} autoFocus />
            {problem("name")}
          </label>
          <label className="field">
            Amount (₹)
            <input name="total" type="number" min={1} step={1} inputMode="numeric" />
            {problem("total")}
          </label>
          <label className="field">
            Phone (optional)
            <input name="phone" type="tel" />
            {problem("phone")}
          </label>
          <label className="field">
            City (optional)
            <input name="city" maxLength={60} />
            {problem("city")}
          </label>
          <label className="field">
            For
            <select name="cause">
              {Object.entries(causes).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Date
            <input name="date" type="date" defaultValue={today()} max={today()} />
            {problem("date")}
          </label>
          <label className="field">
            Paid by
            <select name="method">
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank">Bank transfer</option>
            </select>
          </label>
          <label className="field">
            UTR (optional)
            <input name="utr" maxLength={30} />
            {problem("utr")}
          </label>
        </div>
        <label className="field">
          Message (optional)
          <textarea name="message" rows={2} maxLength={1000} />
          {problem("message")}
        </label>
        {problem("form")}
        <div className="actions end">
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button primary" disabled={busy}>
            {busy ? "Saving…" : "Save donation"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
