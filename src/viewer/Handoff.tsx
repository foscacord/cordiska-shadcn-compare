import { Check, Copy, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { T } from "./i18n";

// Shows the code that goes to the developers and has already put it in the clipboard.
export default function Handoff({ t, code, onClose }: { t: T; code: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [toast, setToast] = useState<{ ok: boolean } | null>(null);

  const copy = () => navigator.clipboard.writeText(code).then(() => setToast({ ok: true }), () => setToast({ ok: false }));

  useEffect(() => {
    ref.current?.showModal();
    copy();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <dialog ref={ref} className="win help handoff" aria-labelledby="handoff-title" onClose={onClose}>
      <div className="win-bar"><h2 id="handoff-title">Handoff</h2></div>
      <pre tabIndex={0}><code>{code}</code></pre>
      <form method="dialog" className="actions">
        <button type="button" className="btn" onClick={copy}><Copy size={18} aria-hidden /> {t("Copia di nuovo")}</button>
        <button className="btn primary">{t("Chiudi")}</button>
      </form>
      <div role="status">
        {toast && (
          <p className={toast.ok ? "toast" : "toast failed"}>
            {toast.ok ? <Check size={20} aria-hidden /> : <TriangleAlert size={20} aria-hidden />}
            {t(toast.ok ? "Codice copiato" : "Copia non riuscita")}
          </p>
        )}
      </div>
    </dialog>
  );
}
