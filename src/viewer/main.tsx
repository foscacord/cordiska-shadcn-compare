import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/geist-pixel";
import App from "./App";
import logo from "./logo.svg";
import "./viewer.css";

if (import.meta.env.VITE_DEMO_LINK) await import("./demo");

document.querySelector<HTMLLinkElement>("link[rel=icon]")!.href = logo;

createRoot(document.getElementById("root")!).render(<App />);
