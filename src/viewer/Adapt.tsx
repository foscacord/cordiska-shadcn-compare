import { ClipboardCopy, Wrench } from "lucide-react";
import type { T } from "./i18n";

// what the designer changes in the frame so that it matches the code: copied all at once, or done by the AI on a copy
export default function Adapt({ t, items, summary, busy, onCopy, onFix }: {
  t: T;
  items: string[];
  summary?: string;
  busy: boolean;
  onCopy: (text: string) => void;
  onFix: () => void;
}) {
  const title = t("Adeguare in Figma");
  return (
    <section className="adapt" aria-labelledby="adapt-title">
      <div className="adapt-head">
        <h3 id="adapt-title">{title}</h3>
        <button className="btn primary" disabled={busy} onClick={onFix}>
          <Wrench size={18} aria-hidden /> {t("Sistema in Figma")}
        </button>
        <button className="btn icon" aria-label={t("Copia tutto")} title={t("Copia tutto")} onClick={() => onCopy(`${title}:\n${items.map((i) => `- ${i}`).join("\n")}`)}>
          <ClipboardCopy size={20} aria-hidden />
        </button>
      </div>
      {summary && <p className="summary" role="status">{summary}</p>}
      <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </section>
  );
}
