import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { T } from "./i18n";

// target = data-tour value of what each step lights up
const STEPS = [
  { target: "kit", label: "Scegli il kit", text: "Apri «Kit UI Figma» e duplica il kit nel tuo Figma." },
  { target: "design", label: "Scegli il design system", text: "Prendine uno dal menu, o carica il tuo .md." },
  { target: "link", label: "Incolla il link Figma", text: "In Figma: tasto destro sul frame → Copy link to selection. Incollalo qui." },
  { target: "genera", label: "Premi «Genera»", text: "Col plugin aperto in Figma. La barra segna a che punto è." },
  { target: "code", label: "Guarda il risultato", text: "Il codice è a destra: prova telefono, tablet, scuro e schermo intero." },
  { target: "problems", label: "Leggi i problemi", text: "«Problemi» dice cosa non torna." },
  { target: "problems", label: "Risolvi", text: "Premi «Sistema in Figma»: in lista restano solo le differenze ancora aperte." },
  { target: "save", label: "Salva", text: "Dai un nome: lo ritrovi in «Salvati»." },
  { target: "handoff", label: "Fai handoff", text: "Il codice è già copiato: incollalo nel messaggio per gli sviluppatori." },
];

type Box = { top: number; left: number; width: number; height: number };

export default function Tour({ t, onClose, onDone }: { t: T; onClose: () => void; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  useEffect(() => {
    const target = document.querySelector(`[data-tour="${step.target}"]`);
    if (!target) return setBox(null);
    target.scrollIntoView({ block: "nearest" });
    const measure = () => {
      const { top, left, width, height } = target.getBoundingClientRect();
      setBox({ top, left, width, height });
    };
    measure();
    // the status line and the empty state change sizes while the tour is open
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(target);
    addEventListener("resize", measure);
    addEventListener("scroll", measure, true);
    return () => {
      observer.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("scroll", measure, true);
    };
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      {box && <div className="spotlight" style={box} aria-hidden />}
      <aside className="win tour" aria-label={t("Tutorial")}>
        <div className="tour-head">
          <span>{index + 1}/{STEPS.length}</span>
          <button className="btn icon" aria-label={t("Chiudi")} title={t("Chiudi")} onClick={onClose}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <div aria-live="polite">
          <h2>{t(step.label)}</h2>
          <p>{t(step.text)}</p>
          {last && <p className="note">{t("Questo è un prototipo rudimentale per farvi iniziare a lavorare. Serve anche un collegamento alla documentazione di ogni componente (tipo Storybook), e vale la pena valutare un riquadro per questo anche nella piattaforma.")}</p>}
        </div>
        <div className="actions">
          {index > 0 && <button className="btn" onClick={() => setIndex(index - 1)}>{t("Indietro")}</button>}
          <button className="btn primary" onClick={() => (last ? onDone() : setIndex(index + 1))}>
            {t(last ? "Apri la guida" : "Avanti")}
          </button>
        </div>
      </aside>
    </>
  );
}
