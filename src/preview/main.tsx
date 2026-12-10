import "@fontsource-variable/figtree";
import "@fontsource/libre-bodoni/500.css";
import "@fontsource/geist-pixel";
import { Component, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import Mockup from "@/mockup/Mockup";
import "@/index.css";
import "@/design-theme.css";

class Boundary extends Component<{ children: ReactNode }, { error: string }> {
  state = { error: "" };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    return this.state.error ? <pre className="p-6 whitespace-pre-wrap">{this.state.error}</pre> : this.props.children;
  }
}

const applyTheme = (dark: boolean) => document.documentElement.classList.toggle("dark", dark);
applyTheme(new URLSearchParams(location.search).get("theme") === "dark");
window.addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data?.type === "theme") applyTheme(e.data.dark);
});

// a hot reload can run this module again: reuse the same React root
const el = document.getElementById("root") as HTMLElement & { _root?: Root };
(el._root ??= createRoot(el)).render(
  <Boundary>
    <Mockup />
  </Boundary>,
);
