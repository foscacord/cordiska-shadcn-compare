import { ClipboardCopy } from "lucide-react";
import type { T } from "./i18n";

// what the designer changes in the frame so that it matches the code: copied all at once
export default function Adapt({ t, items, onCopy }: { t: T; items: string[]; onCopy: (text: string) => void }) {
  const title = t("Adeguare in Figma");
  return (
    <section className="adapt" aria-labelledby="adapt-title">
      <div className="adapt-head">
        <h3 id="adapt-title">{title}</h3>
        <button className="btn icon" aria-label={t("Copia tutto")} title={t("Copia tutto")} onClick={() => onCopy(`${title}:\n${items.map((i) => `- ${i}`).join("\n")}`)}>
          <ClipboardCopy size={20} aria-hidden />
        </button>
      </div>
      <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </section>
  );
}
