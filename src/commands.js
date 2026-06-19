import { EditorSelection } from "@codemirror/state";

function toggleWrap(view, marker) {
  const { state } = view;
  const sel = state.selection.main;
  if (sel.empty) {
    view.dispatch({
      changes: { from: sel.from, insert: marker + marker },
      selection: EditorSelection.cursor(sel.from + marker.length),
    });
    return;
  }
  const text = state.doc.sliceString(sel.from, sel.to);
  const before = state.doc.sliceString(Math.max(0, sel.from - marker.length), sel.from);
  const after = state.doc.sliceString(sel.to, Math.min(state.doc.length, sel.to + marker.length));
  if (before === marker && after === marker) {
    view.dispatch({
      changes: [
        { from: sel.from - marker.length, to: sel.from, insert: "" },
        { from: sel.to, to: sel.to + marker.length, insert: "" },
      ],
      selection: EditorSelection.range(sel.from - marker.length, sel.to - marker.length),
    });
  } else {
    view.dispatch({
      changes: [
        { from: sel.from, insert: marker },
        { from: sel.to, insert: marker },
      ],
      selection: EditorSelection.range(sel.from + marker.length, sel.to + marker.length),
    });
  }
}

export const toggleBold = (view) => toggleWrap(view, "**");
export const toggleStrikethrough = (view) => toggleWrap(view, "~~");
export const toggleHighlight = (view) => toggleWrap(view, "==");

export function insertLink(view) {
  const { state } = view;
  const sel = state.selection.main;
  if (sel.empty) {
    view.dispatch({
      changes: { from: sel.from, insert: "[text](url)" },
      selection: EditorSelection.range(sel.from + 1, sel.from + 5),
    });
  } else {
    const text = state.doc.sliceString(sel.from, sel.to);
    const insert = `[${text}](url)`;
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert },
      selection: EditorSelection.range(sel.from + text.length + 3, sel.from + text.length + 6),
    });
  }
}

function toggleLinePrefix(view, prefix) {
  const { state } = view;
  const sel = state.selection.main;
  const fromLine = state.doc.lineAt(sel.from);
  const toLine = state.doc.lineAt(sel.to);
  const changes = [];
  let allHaveExact = true;
  for (let n = fromLine.number; n <= toLine.number; n++) {
    const line = state.doc.line(n);
    if (!line.text.startsWith(prefix)) allHaveExact = false;
  }
  for (let n = fromLine.number; n <= toLine.number; n++) {
    const line = state.doc.line(n);
    if (allHaveExact) {
      changes.push({ from: line.from, to: line.from + prefix.length, insert: "" });
    } else {
      const m = line.text.match(/^(- \[([ xX])\] |- )/);
      if (m) {
        changes.push({ from: line.from, to: line.from + m[0].length, insert: prefix });
      } else if (line.text.length === 0 || !line.text.startsWith(prefix)) {
        changes.push({ from: line.from, insert: prefix });
      }
    }
  }
  let selection;
  if (!allHaveExact && sel.empty) {
    const line = fromLine;
    selection = EditorSelection.cursor(line.from + prefix.length);
  }
  view.dispatch({ changes, selection });
}

export const toggleList = (view) => toggleLinePrefix(view, "- ");
export const toggleCheckbox = (view) => toggleLinePrefix(view, "- [ ] ");
