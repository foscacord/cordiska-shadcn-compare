// Sends every problem of the preview to the viewer.
export function report(message: string) {
  window.parent.postMessage({ type: "problem", message }, location.origin);
}

window.parent.postMessage({ type: "reset" }, location.origin);
window.addEventListener("error", (e) => report(e.message));
window.addEventListener("unhandledrejection", (e) => report(String(e.reason)));

const consoleError = console.error;
console.error = (...args: unknown[]) => {
  const error = args.find((a) => a instanceof Error);
  report(error ? error.message : args.map(String).join(" ").slice(0, 400));
  consoleError(...args);
};

import.meta.hot?.on("vite:error", (e) => report(e.err.message));
import.meta.hot?.on("vite:beforeUpdate", () => window.parent.postMessage({ type: "reset" }, location.origin));
