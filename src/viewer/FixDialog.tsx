import { Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { T } from "./i18n";

// Asks before the AI touches Figma, and whether it should work on a copy.
export default function FixDialog({ t, onFix, onClose }: { t: T; onFix: (duplicate: boolean) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [duplicate, setDuplicate] = useState(false);

  useEffect(() => ref.current?.showModal(), []);

  return (
    <dialog ref={ref} className="win help fix" aria-labelledby="fix-title" onClose={onClose}>
      <div className="win-bar"><h2 id="fix-title">{t("Sistema in Figma")}</h2></div>
      <label className="switch">
        <span>{t("Duplica prima")}</span>
        <input type="checkbox" role="switch" checked={duplicate} onChange={(e) => setDuplicate(e.target.checked)} />
      </label>
      <p>{t(duplicate ? "Lavora su una copia: l'originale resta com'è." : "Modifica l'originale, consigliato per i componenti. Ctrl+Z in Figma annulla.")}</p>
      <form method="dialog" className="actions">
        <button className="btn">{t("Annulla")}</button>
        <button type="button" className="btn primary" onClick={() => { onFix(duplicate); ref.current?.close(); }}>
          <Wrench size={18} aria-hidden /> {t("Sistema")}
        </button>
      </form>
    </dialog>
  );
}
