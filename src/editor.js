import { EditorState } from "@codemirror/state";
import { EditorView, keymap, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { livePreview } from "./live-preview.js";
import { editorTheme } from "./theme.js";
import { Highlight } from "./highlight-extension.js";
import {
  toggleBold,
  toggleStrikethrough,
  toggleHighlight,
  insertLink,
  toggleList,
  toggleCheckbox,
} from "./commands.js";

const keybindings = keymap.of([
  { key: "Mod-b", run: toggleBold, preventDefault: true },
  { key: "Mod-Shift-x", run: toggleStrikethrough, preventDefault: true },
  { key: "Mod-h", run: toggleHighlight, preventDefault: true },
  { key: "Mod-k", run: insertLink, preventDefault: true },
  { key: "Mod-l", run: toggleList, preventDefault: true },
  { key: "Mod-Shift-c", run: toggleCheckbox, preventDefault: true },
]);

export function createEditor(parent, initialDoc, onChange) {
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: initialDoc,
      extensions: [
        markdown({ base: markdownLanguage, extensions: [Highlight] }),
        EditorView.lineWrapping,
        history(),
        highlightActiveLine(),
        livePreview,
        editorTheme(),
        keybindings,
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((v) => {
          if (v.docChanged) onChange(v.state.doc.toString());
        }),
      ],
    }),
  });

  return {
    view,
    setDoc(text) {
      if (text === view.state.doc.toString()) return;
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: text },
      });
    },
    commands: {
      toggleBold,
      toggleStrikethrough,
      toggleHighlight,
      insertLink,
      toggleList,
      toggleCheckbox,
    },
  };
}
