// Local-only API (dev server) for the "Salvati" menu.
import { jsonRoute } from "./http.js";
import { isUnsaved, listSaved, openMockup, readCode, saveMockup, setAligned, suggestName } from "./mockups-store.js";

export function mockupsApi(root) {
  const state = (figmaUrl = "") => ({
    items: listSaved(root),
    suggestion: suggestName(root, figmaUrl),
    unsaved: isUnsaved(root),
    code: readCode(root),
  });

  return {
    name: "mockups-api",
    configureServer(server) {
      jsonRoute(server, "/api/mockups", {
        get: (query) => state(query.get("figmaUrl") ?? ""),
        post: ({ action, id, name, figmaUrl, design, aligned }) => {
          if (action === "save") saveMockup(root, { name, figmaUrl, design });
          else if (action === "aligned") setAligned(root, id, aligned);
          else if (action === "open") {
            const opened = openMockup(root, id);
            return { ...state(opened.figmaUrl), opened };
          } else throw new Error("Richiesta non valida");
          return state(figmaUrl);
        },
      });
    },
  };
}
