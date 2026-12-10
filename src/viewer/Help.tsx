import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { T } from "./i18n";

const LOGIN = "claude auth login";

export default function Help({ t, onClose }: { t: T; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => ref.current?.showModal(), []);

  const link = (href: string, label: string) => <a href={href} target="_blank" rel="noreferrer">{label} ↗</a>;

  return (
    <dialog ref={ref} className="win help" aria-labelledby="help-title" onClose={onClose}>
      <div className="win-bar"><h2 id="help-title">{t("Guida")}</h2></div>
      <div className="help-body">
        <h3>{t("Una volta sola")}</h3>
        <ol>
          <li>
            {t("Installa Claude Code, poi accedi dal terminale.")} {link("https://claude.com/claude-code", "Claude Code")}
            <div className="command">
              <code>{LOGIN}</code>
              <button
                className="btn icon"
                aria-label={t(copied ? "Comando copiato" : "Copia comando")}
                title={t(copied ? "Comando copiato" : "Copia comando")}
                onClick={() => navigator.clipboard.writeText(LOGIN).then(() => setCopied(true), () => setCopied(false))}
              >
                {copied ? <Check size={20} aria-hidden /> : <Copy size={20} aria-hidden />}
              </button>
            </div>
          </li>
          <li>
            {t("Scarica lo zip del plugin ponte e scompattalo.")} {link("https://github.com/gethopp/figma-mcp-bridge/releases/latest", "figma-mcp-bridge")}
            <p className="why">{t("Perché non Figma CLI: col plugin la tua AI legge Figma senza eseguire comandi sul tuo computer.")}</p>
          </li>
          <li>
            {t("In Figma desktop:")} <b>Plugins → Development → Import plugin from manifest</b>
          </li>
        </ol>
        <h3>{t("Ogni volta")}</h3>
        <ol start={4}>
          <li>{t("Apri il file in Figma, avvia il plugin e lascialo aperto.")}</li>
          <li>{t("Tasto destro sul frame → Copy link to selection. Incollalo a sinistra.")}</li>
          <li>{t("Premi «Genera»: a destra compare il codice.")}</li>
        </ol>
      </div>
      <form method="dialog" className="actions">
        <button className="btn primary">{t("Chiudi")}</button>
      </form>
    </dialog>
  );
}
