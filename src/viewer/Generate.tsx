import { useEffect, useRef, useState } from "react";
import type { Lang, T } from "./i18n";

export type Job = { status: "idle" | "running" | "done" | "error"; step: string; error: string; startedAt: number; issues: string[] };

const STEPS: Record<string, string> = { reading: "Leggo Figma…", writing: "Scrivo il codice…" };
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
    start: (figmaUrl: string, lang: Lang) => {
      setSeconds(0);
      return call({ action: "start", figmaUrl, lang });
    },
    stop: () => call({ action: "stop" }),
  };
}

export function GenerateStatus({ t, job, seconds }: { t: T; job: Job; seconds: number }) {
  if (job.status === "running") return <p className="job" role="status">{t(STEPS[job.step] ?? "Avvio la tua AI…")} {seconds}s</p>;
  if (job.status === "error") return <p className="job failed" role="alert">{t(job.error)}</p>;
  if (job.status === "done") return <p className="job" role="status">{t("Codice generato")}</p>;
  return null;
}
