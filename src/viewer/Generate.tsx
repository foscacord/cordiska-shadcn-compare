import { useEffect, useRef, useState } from "react";
import type { Lang, T } from "./i18n";

export type Job = { status: "idle" | "running" | "done" | "error"; step: string; error: string; startedAt: number; issues: string[]; codeIssues: string[]; kind?: "start" | "fix"; duplicate?: boolean; summary?: string };

const STEPS: Record<string, string> = { reading: "Leggo Figma…", writing: "Scrivo il codice…", fixing: "Sistemo in Figma…" };
const IDLE: Job = { status: "idle", step: "", error: "", startedAt: 0, issues: [], codeIssues: [] };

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
    start: (figmaUrl: string, lang: Lang) => {
      setSeconds(0);
      return call({ action: "start", figmaUrl, lang });
    },
    fix: (figmaUrl: string, lang: Lang, duplicate: boolean) => {
      setSeconds(0);
      return call({ action: "fix", figmaUrl, lang, duplicate });
    },
    stop: () => call({ action: "stop" }),
  };
}

// The AI reports phases, not percentages: each phase has its own stretch of the bar, which the fill
// approaches with time and never completes until the next phase really starts.
const PHASES: Record<string, [from: number, to: number]> = { starting: [0.02, 0.25], reading: [0.25, 0.65], writing: [0.65, 0.95], fixing: [0.5, 0.95] };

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
  if (job.status === "done") return <p className="job" role="status">{t(job.kind !== "fix" ? "Codice generato" : job.duplicate ? "Fatto: guarda la copia in Figma" : "Fatto: guarda il frame in Figma")}</p>;
  return null;
}
