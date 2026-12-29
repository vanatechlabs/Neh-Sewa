import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/** A panel over the page. The browser's own dialog handles Escape and keyboard focus. */
export function Modal({
  title,
  onClose,
  side,
  children,
}: {
  title: string;
  onClose: () => void;
  side?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={side ? "modal side-panel" : "modal"}
      aria-label={title}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-body">
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
