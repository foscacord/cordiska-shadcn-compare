import { useEffect, useRef, useState, type ChangeEvent } from "react";
import config from "../../figma.config.json";
import logo from "./logo.svg";
import logotype from "./logotype.svg";

const WIDTHS = [
  { label: "375", value: "375px" },
  { label: "768", value: "768px" },
  { label: "Pieno", value: "100%" },
];
const FIGMA_LINK = /^https:\/\/(www\.)?figma\.com\/(design|file|proto)\//;

function buildPrompt(figmaUrl: string) {
  return `Ricostruisci in codice questo frame Figma: ${figmaUrl || "<incolla il link del frame>"}

1. Leggi AGENTS.md e DESIGN.md in questo progetto.
2. Scrivi il risultato in src/mockup/Mockup.tsx usando i componenti shadcn/ui (se ne manca uno: npx shadcn@latest add <nome>).
3. Controlla il visualizzatore aperto nel browser: a sinistra Figma, a destra il tuo codice. Correggi le differenze.`;
}

export default function App() {
  const [url, setUrl] = useState(() => localStorage.getItem("figmaUrl") ?? config.figmaUrl);
  const [designs, setDesigns] = useState<string[]>([]);
  const [active, setActive] = useState("");
  const [notice, setNotice] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const [showProblems, setShowProblems] = useState(false);
  const [width, setWidth] = useState("100%");
  const [dark, setDark] = useState(false);
  const preview = useRef<HTMLIFrameElement>(null);
  const valid = FIGMA_LINK.test(url);

  useEffect(() => localStorage.setItem("figmaUrl", url), [url]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === "reset") setProblems([]);
      if (e.data?.type === "problem") setProblems((p) => (p.includes(e.data.message) ? p : [...p, e.data.message]));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const sendTheme = () => preview.current?.contentWindow?.postMessage({ type: "theme", dark }, location.origin);
  useEffect(sendTheme, [dark]);

  async function api(body?: object) {
    const res = await fetch("/api/designs", body ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    } : undefined);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setDesigns(data.designs);
    setActive(data.active);
    return data;
  }

  const flash = (text: string) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 2500);
  };
  const fail = () => flash("Non riuscito: controlla che «npm run dev» sia acceso");

  // on first load, re-apply the saved design so DESIGN.md and the theme match the dropdown
  useEffect(() => {
    api().then((d) => api({ name: d.active })).catch(fail);
  }, []);

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await api({ name: file.name, content: await file.text() });
      flash("Design salvato");
    } catch (error) {
      flash((error as Error).message);
    }
  }

  const copy = (text: string, done: string) =>
    navigator.clipboard.writeText(text).then(() => flash(done), () => flash("Copia non riuscita"));

  return (
    <div className="shell">
      <header className="menubar">
        <h1><img src={logo} alt="" /><img className="wordmark" src={logotype} alt="by Cordiska" /></h1>
        <details className="kits" onKeyDown={(e) => e.key === "Escape" && (e.currentTarget.open = false)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && (e.currentTarget.open = false)}>
          <summary className="btn">Kit UI Figma ▾</summary>
          <ul>
            {config.kits.map((k) => (
              <li key={k.url}>
                <a href={k.url} target="_blank" rel="noreferrer">{k.name}<span>Apri su Figma ↗</span></a>
              </li>
            ))}
            <li className="soon">Altri kit<span>Coming soon</span></li>
          </ul>
        </details>
        <label className="pick">
          <span>Design</span>
          <select value={active} onChange={(e) => api({ name: e.target.value }).catch(fail)}>
            {designs.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label className="btn">
          Carica .md
          <input type="file" accept=".md,text/markdown" onChange={upload} />
        </label>
        <p className="notice" role="status">{notice}</p>
        <button className="btn primary" onClick={() => copy(buildPrompt(url), "Prompt copiato")}>Copia prompt</button>
      </header>

      <main className="split">
        <section className="win" aria-label="Figma">
          <div className="win-bar"><h2>Figma</h2></div>
          <div className="toolbar">
            <input
              type="url"
              aria-label="Link del frame Figma"
              placeholder="Incolla il link del frame Figma"
              value={url}
              onChange={(e) => setUrl(e.target.value.trim())}
            />
            <button className="btn" disabled={!valid} onClick={() => copy(url, "Link copiato")}>Copia link</button>
            {valid && <a className="btn" href={url} target="_blank" rel="noreferrer">Apri</a>}
          </div>
          <div className="stage">
            {valid ? (
              <iframe title="Mockup Figma" src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`} allowFullScreen />
            ) : (
              <p className="empty">
                {url ? "Questo non è un link di Figma." : "In Figma: tasto destro sul frame → Copy link to selection, poi incollalo qui sopra."}
              </p>
            )}
          </div>
        </section>

        <section className="win" aria-label="Codice">
          <div className="win-bar"><h2>Codice</h2></div>
          <div className="toolbar">
            <div className="seg" role="group" aria-label="Larghezza anteprima">
              {WIDTHS.map((w) => (
                <button key={w.value} aria-pressed={width === w.value} onClick={() => setWidth(w.value)}>{w.label}</button>
              ))}
            </div>
            <button className="btn" aria-pressed={dark} onClick={() => setDark(!dark)}>Scuro</button>
            <button className="btn" onClick={() => preview.current?.contentWindow?.location.reload()}>Ricarica</button>
            <button
              className={`btn status ${problems.length ? "bad" : "ok"}`}
              aria-expanded={showProblems}
              onClick={() => setShowProblems(!showProblems)}
            >
              Problemi: {problems.length}
            </button>
          </div>
          <div className="stage">
            <iframe ref={preview} title="Il tuo codice" src="/preview.html" style={{ width }} onLoad={sendTheme} />
            {showProblems && (
              <div className="problems">
                {problems.length === 0 ? <p>Nessun problema.</p> : (
                  <>
                    <button className="btn" onClick={() => copy(`Risolvi questi errori:\n${problems.join("\n")}`, "Errori copiati")}>
                      Copia per l'AI
                    </button>
                    <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
