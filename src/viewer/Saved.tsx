import { useEffect, useRef, useState } from "react";
import Menu from "./Menu";

export type SavedItem = { id: string; name: string; figmaUrl: string; design: string; aligned: boolean; savedAt: string };
export type SavedState = { items: SavedItem[]; suggestion: string; unsaved: boolean; opened?: SavedItem };

const day = (iso: string) => new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "short" });

export function SavedMenu({ items, current, onRefresh, onOpen, onAligned }: {
  items: SavedItem[];
  current: string;
  onRefresh: () => void;
  onOpen: (item: SavedItem) => void;
  onAligned: (item: SavedItem, aligned: boolean) => void;
}) {
  const done = items.filter((i) => i.aligned).length;
  return (
    <Menu end onOpen={onRefresh} label={items.length ? `Salvati: ${items.length} · ${done} allineati` : "Salvati: 0"}>
      {items.length === 0 && <li className="soon">Ancora niente: salva il primo</li>}
      {items.map((item) => (
        <li key={item.id} className="saved">
          <button aria-current={item.id === current || undefined} onClick={() => onOpen(item)}>
            <b>{item.name}</b>
            <span>{item.design} · {day(item.savedAt)}</span>
          </button>
          <label>
            <input type="checkbox" checked={item.aligned} aria-label={`Allineato: ${item.name}`} onChange={(e) => onAligned(item, e.target.checked)} />
            {item.aligned ? "Allineato" : "Da fare"}
          </label>
        </li>
      ))}
    </Menu>
  );
}

export function SaveDialog({ initial, items, onSave, onClose }: {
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
      <div className="win-bar"><h2 id="save-title">Salva mockup</h2></div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(name).catch((failure: Error) => setError(failure.message));
        }}
      >
        <label>
          Nome del componente
          <input autoFocus required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} onFocus={(e) => e.target.select()} />
        </label>
        <p role="alert">{error}</p>
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>Annulla</button>
          <button type="submit" className="btn primary">{exists ? "Aggiorna" : "Salva"}</button>
        </div>
      </form>
    </dialog>
  );
}
