import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/pixelify-sans";
import App from "./App";
import "./viewer.css";

createRoot(document.getElementById("root")!).render(<App />);
