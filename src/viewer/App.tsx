import { useEffect, useRef, useState, type ChangeEvent } from "react";
import config from "../../figma.config.json";
import logotype from "./logotype.svg";
import Menu from "./Menu";
import { SaveDialog, SavedMenu, type SavedItem, type SavedState } from "./Saved";

const WIDTHS = [
  { label: "375", value: "375px" },
  { label: "768", value: "768px" },
  { label: "Pieno", value: "100%" },
];
const FIGMA_LINK = /^https:\/\/(www\.)?figma\.com\/(design|file|proto)\//;

function buildPrompt(figmaUrl: string) {
  return `Ricostruisci in codice questo frame Figma: ${figmaUrl || "<incolla il link del frame>"}

1. Leggi AGENTS.md e DESIGN.md in questo progetto.
2. Scrivi il risultato in src/mockup/Mockup.tsx usando i componenti shadcn/ui (se ne manca uno: npx shadcn@latest add <nome>). Nella prima riga scrivi // name: <nome del frame o componente Figma>.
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
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [current, setCurrent] = useState(() => localStorage.getItem("savedId") ?? "");
  const [saving, setSaving] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const preview = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const valid = FIGMA_LINK.test(url);

  useEffect(() => localStorage.setItem("figmaUrl", url), [url]);
  useEffect(() => localStorage.setItem("savedId", current), [current]);

  // the browser can leave fullscreen on its own (Esc): follow it
  useEffect(() => {
    const onChange = () => !document.fullscreenElement && setExpanded(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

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

  async function request(path: string, body?: object) {
    const res = await fetch(path, body ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    } : undefined);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }

  async function api(body?: object) {
    const data = await request("/api/designs", body);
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
    mockups().catch(fail);
  }, []);

  async function mockups(body?: object): Promise<SavedState> {
    const data: SavedState = await request(body ? "/api/mockups" : `/api/mockups?figmaUrl=${encodeURIComponent(url)}`, body);
    setSaved(data.items);
    return data;
  }

  // the dialog proposes the name already used for this link, then the Figma frame name
  const askName = () =>
    mockups().then((data) => {
      const same = data.items.find((i) => i.id === current && i.figmaUrl === url) ?? data.items.find((i) => i.figmaUrl === url);
      setSaving(same?.name ?? data.suggestion);
    }).catch(fail);

  async function save(name: string) {
    const data = await mockups({ action: "save", name, figmaUrl: url, design: active });
    const item = data.items.find((i) => i.name.toLowerCase() === name.trim().toLowerCase());
    setCurrent(item?.id ?? "");
    setSaving(null);
    flash("Salvato");
  }

  async function open(item: SavedItem) {
    try {
      const { unsaved } = await mockups();
      if (unsaved && !window.confirm(`Il codice a destra non è salvato. Apro «${item.name}» lo stesso? Una copia resta in saved/.backup.`)) return;
      await mockups({ action: "open", id: item.id });
      setUrl(item.figmaUrl);
      setCurrent(item.id);
      if (item.design !== active && designs.includes(item.design)) await api({ name: item.design });
      preview.current?.contentWindow?.location.reload();
      flash(`Aperto: ${item.name}`);
    } catch (error) {
      flash((error as Error).message);
    }
  }

  // fills the window right away; real fullscreen on top where the browser grants it
  function toggleFullscreen() {
    setExpanded(!expanded);
    if (!expanded) stage.current?.requestFullscreen().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen();
  }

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
        <h1><img src={logotype} alt="by Cordiska" /></h1>
        <Menu label="Kit UI Figma">
          {config.kits.map((k) => (
            <li key={k.url}>
              <a href={k.url} target="_blank" rel="noreferrer">{k.name}<span>Apri su Figma ↗</span></a>
            </li>
          ))}
          <li className="soon">Altri kit<span>Coming soon</span></li>
        </Menu>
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
        <div className="end-group">
          <p role="status">{notice}</p>
          <SavedMenu
            items={saved}
            current={current}
            onRefresh={() => mockups().catch(fail)}
            onOpen={open}
            onAligned={(item, aligned) => mockups({ action: "aligned", id: item.id, aligned, figmaUrl: url }).catch(fail)}
          />
          <button className={valid ? "btn ok" : "btn"} disabled={!valid} onClick={askName}>
            {valid ? "Salva" : "Salva: manca il link Figma"}
          </button>
          <button className="btn primary" onClick={() => copy(buildPrompt(url), "Prompt copiato")}>Copia prompt</button>
        </div>
      </header>
      {saving !== null && <SaveDialog initial={saving} items={saved} onSave={save} onClose={() => setSaving(null)} />}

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
          <div className={expanded ? "stage max" : "stage"} ref={stage}>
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
            <button className="btn full" onClick={toggleFullscreen}>{expanded ? "Esci da schermo intero" : "Schermo intero"}</button>
          </div>
        </section>
      </main>
    </div>
  );
}
