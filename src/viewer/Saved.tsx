import { FolderOpen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang, T } from "./i18n";
import Menu from "./Menu";

export type SavedItem = { id: string; name: string; figmaUrl: string; design: string; aligned: boolean; savedAt: string };
export type SavedState = { items: SavedItem[]; suggestion: string; unsaved: boolean; code: string; opened?: SavedItem };

export function SavedMenu({ t, lang, items, current, onRefresh, onOpen, onAligned }: {
  t: T;
  lang: Lang;
  items: SavedItem[];
  current: string;
  onRefresh: () => void;
  onOpen: (item: SavedItem) => void;
  onAligned: (item: SavedItem, aligned: boolean) => void;
}) {
  const done = items.filter((i) => i.aligned).length;
  const day = (iso: string) => new Date(iso).toLocaleDateString(lang === "en" ? "en-GB" : "it-IT", { day: "numeric", month: "short" });
  return (
    <Menu end onOpen={onRefresh} label={<><FolderOpen size={18} aria-hidden /> <span className="word">{items.length ? t("Salvati: {n} · {done} allineati", { n: items.length, done }) : t("Salvati: 0")}</span></>}>
      {items.length === 0 && <li className="soon">{t("Ancora niente: salva il primo")}</li>}
      {items.map((item) => (
        <li key={item.id} className="saved">
          <button aria-current={item.id === current || undefined} onClick={() => onOpen(item)}>
            <b>{item.name}</b>
            <span>{item.design} · {day(item.savedAt)}</span>
          </button>
          <label>
            <input type="checkbox" checked={item.aligned} aria-label={`${t("Allineato")}: ${item.name}`} onChange={(e) => onAligned(item, e.target.checked)} />
            {item.aligned ? t("Allineato") : t("Da fare")}
          </label>
        </li>
      ))}
    </Menu>
  );
}

export function SaveDialog({ t, initial, items, onSave, onClose }: {
  t: T;
  initial: string;
  items: SavedItem[];
  onSave: (name: string) => Promise<void>;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(initial);
  const [error, setError] = useState("");
  const exists = items.some((i) => i.name.toLowerCase() === name.trim().toLowerCase());

  useEffect(() => ref.current?.showModal(), []);

  return (
    <dialog ref={ref} className="win save" aria-labelledby="save-title" onClose={onClose}>
      <div className="win-bar"><h2 id="save-title">{t("Salva mockup")}</h2></div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(name).catch((failure: Error) => setError(failure.message));
        }}
      >
        <label>
          {t("Nome del componente")}
          <input autoFocus required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} onFocus={(e) => e.target.select()} />
        </label>
        <p role="alert">{t(error)}</p>
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>{t("Annulla")}</button>
          <button type="submit" className="btn primary">{exists ? t("Aggiorna") : t("Salva")}</button>
        </div>
      </form>
    </dialog>
  );
}
