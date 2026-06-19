import { EditorView } from "@codemirror/view";

const spec = {
  "&": {
    backgroundColor: "var(--bg)",
    color: "var(--fg)",
    height: "100%",
    fontSize: "14px",
  },
  ".cm-scroller": {
    fontFamily: "var(--font-ui)",
    lineHeight: "1.7",
    padding: "16px",
  },
  ".cm-content": { padding: 0, caretColor: "var(--accent)" },
  ".cm-line": { padding: "0 4px" },
  ".cm-cursor": { borderLeftColor: "var(--accent)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
    { backgroundColor: "color-mix(in srgb, var(--accent) 20%, transparent)" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--fg) 2%, transparent)" },
  ".cm-gutters": { display: "none" },
  "&.cm-focused": { outline: "none" },
};

export function editorTheme() {
  return EditorView.theme(spec);
}
