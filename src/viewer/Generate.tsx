import { useEffect, useRef, useState } from "react";
import type { Lang, T } from "./i18n";

export type Job = { status: "idle" | "running" | "done" | "error"; step: string; error: string; startedAt: number; issues: string[] };

const STEPS: Record<string, string> = { reading: "Leggo Figma…", writing: "Scrivo il codice…" };
export type Follow = "shadcn" | "figma";
const IDLE: Job = { status: "idle", step: "", error: "", startedAt: 0, issues: [] };

// Follows the generation job; the server is asked only while one is running.
export function useGenerate(request: (path: string, body?: object) => Promise<Job>, onDone: () => void) {
  const [job, setJob] = useState<Job>(IDLE);
  const [seconds, setSeconds] = useState(0);
  const running = job.status === "running";
  const done = useRef(onDone);
  done.current = onDone;

  const call = (body?: object) =>
    request("/api/generate", body).then((next) => {
      setJob((before) => {
        if (before.status === "running" && next.status === "done") done.current();
        return next;
      });
    });

  useEffect(() => {
    call().catch(() => {});
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSeconds(Math.round((Date.now() - job.startedAt) / 1000));
      call().catch(() => {});
    }, 1500);
    return () => clearInterval(timer);
  }, [running, job.startedAt]);

  return {
    job,
    seconds,
    start: (figmaUrl: string, lang: Lang, follow: Follow = "shadcn") => {
      setSeconds(0);
      return call({ action: "start", figmaUrl, lang, follow });
    },
    stop: () => call({ action: "stop" }),
  };
}

// The AI reports phases, not percentages: each phase has its own stretch of the bar, which the fill
// approaches with time and never completes until the next phase really starts.
const PHASES: Record<string, [from: number, to: number]> = { starting: [0.02, 0.25], reading: [0.25, 0.65], writing: [0.65, 0.95] };

function Progress({ label, step, seconds }: { label: string; step: string; seconds: number }) {
  const phase = useRef({ step, since: seconds });
  if (phase.current.step !== step) phase.current = { step, since: seconds };
  const [from, to] = PHASES[step] ?? PHASES.starting;
  const filled = from + (to - from) * (1 - Math.exp(-Math.max(0, seconds - phase.current.since) / 45));
  return (
    <div className="bar" role="progressbar" aria-label={label}>
      <span style={{ transform: `scaleX(${filled})` }} />
    </div>
  );
}

export function GenerateStatus({ t, job, seconds }: { t: T; job: Job; seconds: number }) {
  if (job.status === "running") {
    const label = t(STEPS[job.step] ?? "Avvio la tua AI…");
    return (
      <div className="job">
        <p role="status">{label}</p>
        <Progress label={label} step={job.step} seconds={seconds} />
        <span aria-hidden>{seconds}s</span>
      </div>
    );
  }
  if (job.status === "error") return <p className="job failed" role="alert">{t(job.error)}</p>;
  if (job.status === "done") return <p className="job" role="status">{t("Codice generato")}</p>;
  return null;
}

// shadcn is the default everywhere; copying Figma is only ever an explicit choice
export function FixDialog({ t, onChoose, onClose }: { t: T; onChoose: (follow: Follow) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);

  return (
    <dialog ref={ref} className="win save" aria-labelledby="fix-title" onClose={onClose}>
      <div className="win-bar"><h2 id="fix-title">{t("Quale seguo?")}</h2></div>
      <div className="choices">
        <p>{t("Rigenero il codice con la tua scelta. Il file Figma non viene toccato.")}</p>
        <button autoFocus className="btn primary" onClick={() => onChoose("shadcn")}>{t("Segui shadcn (consigliato)")}</button>
        <button className="btn" onClick={() => onChoose("figma")}>{t("Segui Figma")}</button>
        <button className="btn" onClick={onClose}>{t("Annulla")}</button>
      </div>
    </dialog>
  );
}
