import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Check, CircleHelp, Download, ExternalLink, Handshake, Languages, Link, Maximize2, Minimize2, Monitor, Moon, RotateCw, Save, Smartphone, Tablet, TriangleAlert } from "lucide-react";
import config from "../../figma.config.json";
import comtra from "./comtra.webp";
import Adapt from "./Adapt";
import { GenerateStatus, useGenerate } from "./Generate";
import FixDialog from "./FixDialog";
import Handoff from "./Handoff";
import Help from "./Help";
import { translator, type Lang } from "./i18n";
import logotype from "./logotype.svg";
import Menu from "./Menu";
import { SaveDialog, SavedMenu, type SavedItem, type SavedState } from "./Saved";
import Tour from "./Tour";

const WIDTHS = [
  { label: "Telefono (375)", value: "375px", Icon: Smartphone },
  { label: "Tablet (768)", value: "768px", Icon: Tablet },
  { label: "Computer (pieno)", value: "100%", Icon: Monitor },
];
const ZIP = `https://github.com/foscacord/cordiska-shadcn-compare/archive/refs/tags/v${__VERSION__}.zip`;
const FIGMA_LINK = /^https:\/\/(www\.)?figma\.com\/(design|file|proto)\//;

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("lang") === "en" ? "en" : "it"));
  const t = translator(lang);
  const [url, setUrl] = useState(() => localStorage.getItem("figmaUrl") ?? import.meta.env.VITE_DEMO_LINK ?? config.figmaUrl);
  const [designs, setDesigns] = useState<string[]>([]);
  const [active, setActive] = useState("");
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);
  const noticeTimer = useRef<number>(undefined);
  const [problems, setProblems] = useState<string[]>([]);
  const [showProblems, setShowProblems] = useState(false);
  const [width, setWidth] = useState("100%");
  const [dark, setDark] = useState(false);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [current, setCurrent] = useState(() => localStorage.getItem("savedId") ?? "");
  const [saving, setSaving] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [help, setHelp] = useState(false);
  const [handoff, setHandoff] = useState<string | null>(null);
  const [fixing, setFixing] = useState(false);
  const [tour, setTour] = useState(false);
  const [toured, setToured] = useState(() => localStorage.getItem("toured") === "1");
  // the link the code on the right was written for: until then that window stays empty
  const [generatedUrl, setGeneratedUrl] = useState(() => localStorage.getItem("generatedUrl") ?? import.meta.env.VITE_DEMO_LINK ?? "");
  const preview = useRef<HTMLIFrameElement>(null);
  const codeWindow = useRef<HTMLElement>(null);
  const valid = FIGMA_LINK.test(url);
  const shown = valid && url === generatedUrl;

  useEffect(() => localStorage.setItem("figmaUrl", url), [url]);
  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
    document.title = `${t("Figma vs codice")} · by Cordiska`;
  }, [lang]);
  useEffect(() => localStorage.setItem("savedId", current), [current]);
  useEffect(() => localStorage.setItem("generatedUrl", generatedUrl), [generatedUrl]);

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

  // a timed box bottom right: green when it worked, red when it did not
  const flash = (text: string, ok = false) => {
    clearTimeout(noticeTimer.current);
    setNotice({ text, ok });
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4000);
  };
  const fail = () => flash(import.meta.env.VITE_DEMO_LINK ? "Online si può solo guardare: per provarlo scarica il progetto" : "Non riuscito: controlla che «npm run dev» sia acceso");

  const generate = useGenerate(request, () => preview.current?.contentWindow?.location.reload());
  const codeProblems = shown ? [...problems, ...generate.job.codeIssues] : [];
  const issues = shown ? [...codeProblems, ...generate.job.issues] : [];
  const running = generate.job.status === "running";
  // after "Sistema in Figma" the list holds only what is still open: open it, so it is seen
  const fixed = generate.job.status === "done" && generate.job.kind === "fix" && !generate.job.duplicate;
  useEffect(() => {
    if (fixed) setShowProblems(true);
  }, [fixed]);

  // the link is kept aside while the AI works, so a page reload in the meantime does not lose it
  useEffect(() => {
    const pending = localStorage.getItem("pendingUrl");
    if (generate.job.status !== "done" || !pending) return;
    localStorage.removeItem("pendingUrl");
    setGeneratedUrl(pending);
  }, [generate.job.status]);

  const start = () => {
    localStorage.setItem("pendingUrl", url);
    generate.start(url, lang).catch((e: Error) => flash(e.message));
  };

  const fix = (duplicate: boolean) => {
    generate.fix(url, lang, duplicate).catch((e: Error) => flash(e.message));
  };

  const endTour = () => {
    setTour(false);
    setToured(true);
    localStorage.setItem("toured", "1");
  };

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
    flash("Salvato", true);
  }

  async function open(item: SavedItem) {
    try {
      const { unsaved } = await mockups();
      if (unsaved && !window.confirm(t("Il codice a destra non è salvato. Apro «{name}» lo stesso? Una copia resta in saved/.backup.", { name: item.name }))) return;
      await mockups({ action: "open", id: item.id });
      setUrl(item.figmaUrl);
      setGeneratedUrl(item.figmaUrl);
      setCurrent(item.id);
      if (item.design !== active && designs.includes(item.design)) await api({ name: item.design });
      preview.current?.contentWindow?.location.reload();
      flash(t("Aperto: {name}", { name: item.name }), true);
    } catch (error) {
      flash((error as Error).message);
    }
  }

  // fills the window right away; real fullscreen on top where the browser grants it
  function toggleFullscreen() {
    setExpanded(!expanded);
    if (!expanded) codeWindow.current?.requestFullscreen().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen();
  }

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await api({ name: file.name, content: await file.text() });
      flash("Design salvato", true);
    } catch (error) {
      flash((error as Error).message);
    }
  }

  const copy = (text: string, done: string) =>
    navigator.clipboard.writeText(text).then(() => flash(done, true), () => flash("Copia non riuscita"));

  const handOff = () =>
    mockups().then((data) => setHandoff(`// Figma: ${url}\n\n${data.code}`)).catch(fail);

  return (
    <div className="shell">
      <header className="menubar">
        <h1>
          <a href="https://foscacordidonne.webflow.io" target="_blank" rel="noreferrer"><img src={logotype} alt="by Cordiska" /></a>
          <span aria-hidden>×</span>
          <a className="comtra" href="https://comtra.dev" target="_blank" rel="noreferrer"><img src={comtra} alt="Comtra" /></a>
        </h1>
        <span data-tour="kit">
        <Menu label={t("Kit UI Figma")}>
          {config.kits.map((k) => (
            <li key={k.url}>
              <a href={k.url} target="_blank" rel="noreferrer">{k.name}<span>{t("Apri su Figma ↗")}</span></a>
            </li>
          ))}
          <li className="soon">{t("Altri kit")}<span>Coming soon</span></li>
        </Menu>
        </span>
        <div className="design-group" data-tour="design">
          <select aria-label={t("Design")} title={t("Design")} value={active} onChange={(e) => api({ name: e.target.value }).catch(fail)}>
            {designs.map((d) => <option key={d}>{d}</option>)}
          </select>
          <label className="btn primary">
            {t("Carica .md")}
            <input type="file" accept=".md,text/markdown" onChange={upload} />
          </label>
        </div>
        <div className="end-group">
          <a className="btn" href={ZIP} aria-label={t("Scarica il progetto")} title={t("Scarica il progetto")}>
            <Download size={18} aria-hidden />
            <span className="download">
              v{__VERSION__} · {new Date(__RELEASED__).toLocaleDateString(lang, { day: "numeric", month: "short" })}
              <small lang="en">only works locally</small>
            </span>
          </a>
          <SavedMenu
            t={t}
            lang={lang}
            items={saved}
            current={current}
            onRefresh={() => mockups().catch(fail)}
            onOpen={open}
            onAligned={(item, aligned) => mockups({ action: "aligned", id: item.id, aligned, figmaUrl: url }).catch(fail)}
          />
          <button className={shown ? "btn ok" : "btn"} data-tour="save" disabled={!shown} title={valid ? t("Salva") : t("Salva: manca il link Figma")} onClick={askName}>
            <Save size={18} aria-hidden /> <span className="word">{valid ? t("Salva") : t("Salva: manca il link Figma")}</span>
          </button>
          <button className="btn primary" data-tour="handoff" disabled={!shown} title={t("Fai handoff")} onClick={handOff}><Handshake size={18} aria-hidden /> <span className="word">{t("Fai handoff")}</span></button>
          <button className="btn" aria-label={t("Passa all'inglese")} title={t("Passa all'inglese")} onClick={() => setLang(lang === "it" ? "en" : "it")}>
            <Languages size={18} aria-hidden /> {lang.toUpperCase()}
          </button>
          <button className={toured ? "btn icon" : "btn icon blink"} aria-label={t("Guida")} title={t("Guida")} onClick={() => (toured ? setHelp(true) : setTour(true))}>
            <CircleHelp size={20} aria-hidden />
          </button>
        </div>
      </header>
      <div role="status">
        {notice && (
          <p className={notice.ok ? "toast" : "toast failed"}>
            {notice.ok ? <Check size={20} aria-hidden /> : <TriangleAlert size={20} aria-hidden />}
            {t(notice.text)}
          </p>
        )}
      </div>
      {help && <Help t={t} onClose={() => setHelp(false)} onTour={() => { setHelp(false); setTour(true); }} />}
      {tour && <Tour t={t} onClose={endTour} onDone={() => { endTour(); setHelp(true); }} />}
      {fixing && <FixDialog t={t} onFix={fix} onClose={() => setFixing(false)} />}
      {handoff !== null && <Handoff t={t} code={handoff} onClose={() => setHandoff(null)} />}
      {saving !== null && <SaveDialog t={t} initial={saving} items={saved} onSave={save} onClose={() => setSaving(null)} />}

      <main className="split">
        <section className="win" aria-label="Figma">
          <div className="win-bar"><h2>Figma</h2></div>
          <div className="toolbar">
            <input
              data-tour="link"
              type="url"
              aria-label={t("Link del frame Figma")}
              placeholder={t("Incolla il link del frame Figma")}
              value={url}
              onChange={(e) => setUrl(e.target.value.trim())}
            />
            <button className="btn icon" aria-label={t("Copia link")} title={t("Copia link")} disabled={!valid} onClick={() => copy(url, "Link copiato")}>
              <Link size={20} aria-hidden />
            </button>
            {valid && (
              <a className="btn icon" aria-label={t("Apri")} title={t("Apri")} href={url} target="_blank" rel="noreferrer">
                <ExternalLink size={20} aria-hidden />
              </a>
            )}
            {running ? (
              <button className="btn bad" onClick={() => generate.stop().catch(fail)}>{t("Ferma")}</button>
            ) : (
              <button className="btn primary" data-tour="genera" disabled={!valid || shown} title={shown ? t("Il codice di questo link c'è già: cambia link per generarne un altro") : undefined} onClick={start}>{t("Genera")}</button>
            )}
            <GenerateStatus t={t} job={generate.job} seconds={generate.seconds} />
          </div>
          <div className="stage">
            {valid ? (
              <iframe title={t("Mockup Figma")} src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`} allowFullScreen />
            ) : (
              <p className="empty">
                {url ? t("Questo non è un link di Figma.") : t("In Figma: tasto destro sul frame → Copy link to selection, poi incollalo qui sopra.")}
              </p>
            )}
          </div>
        </section>

        <section className={expanded ? "win max" : "win"} data-tour="code" aria-label={t("Codice")} ref={codeWindow}>
          <div className="win-bar"><h2>{t("Codice")}</h2><span className="chip">{t("Fonte della verità")}</span></div>
          <div className="toolbar">
            <div className="seg" role="group" aria-label={t("Larghezza anteprima")}>
              {WIDTHS.map((w) => (
                <button key={w.value} aria-label={t(w.label)} title={t(w.label)} aria-pressed={width === w.value} onClick={() => setWidth(w.value)}>
                  <w.Icon size={20} aria-hidden />
                </button>
              ))}
            </div>
            <button className="btn icon" aria-label={t("Scuro")} title={t("Scuro")} aria-pressed={dark} onClick={() => setDark(!dark)}>
              <Moon size={20} aria-hidden />
            </button>
            <button className="btn icon" aria-label={t("Ricarica")} title={t("Ricarica")} onClick={() => preview.current?.contentWindow?.location.reload()}>
              <RotateCw size={20} aria-hidden />
            </button>
            <button
              className={`btn status ${issues.length ? "bad" : shown ? "ok" : ""}`}
              data-tour="problems"
              disabled={!shown}
              aria-expanded={showProblems}
              onClick={() => setShowProblems(!showProblems)}
            >
              <TriangleAlert size={18} aria-hidden /> {t("Problemi: {n}", { n: issues.length })}
            </button>
          </div>
          <div className="stage">
            {shown ? (
              <iframe ref={preview} title={t("Il tuo codice")} src="/preview.html" style={{ width }} onLoad={sendTheme} />
            ) : (
              <div className="empty">
                <p>{t(running ? "Sto scrivendo il codice…" : "Qui compare il codice: incolla il link a sinistra e premi «Genera».")}</p>
                {valid && !running && <button className="btn" onClick={() => setGeneratedUrl(url)}>{t("Mostra il codice che c'è già")}</button>}
              </div>
            )}
            {shown && showProblems && (
              <div className="problems">
                {issues.length === 0 ? (
                  <>
                    <p role="status">{t(fixed ? "Tutto sistemato in Figma." : "Nessun problema.")}</p>
                    {fixed && generate.job.summary && <p className="summary">{generate.job.summary}</p>}
                  </>
                ) : (
                  <>
                    {codeProblems.length > 0 && (
                      <section>
                        <div className="code-head">
                          <h3>{t("Codice")}</h3>
                          <button className="btn" onClick={() => copy(`${t("Risolvi questi errori:")}\n${codeProblems.join("\n")}`, "Errori copiati")}>
                            {t("Copia per l'AI")}
                          </button>
                        </div>
                        <ul>{codeProblems.map((p) => <li key={p}>{p}</li>)}</ul>
                      </section>
                    )}
                    {generate.job.issues.length > 0 && (
                      <Adapt t={t} items={generate.job.issues} summary={generate.job.kind === "fix" ? generate.job.summary : ""} busy={running} onCopy={(text) => copy(text, "Copiato")} onFix={() => setFixing(true)} />
                    )}
                  </>
                )}
              </div>
            )}
            <button
              className="btn full"
              aria-label={t(expanded ? "Esci da schermo intero" : "Schermo intero")}
              title={t(expanded ? "Esci da schermo intero" : "Schermo intero")}
              onClick={toggleFullscreen}
            >
              {expanded ? <Minimize2 size={20} aria-hidden /> : <Maximize2 size={20} aria-hidden />}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
