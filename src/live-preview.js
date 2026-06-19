import { ViewPlugin, Decoration, WidgetType } from "@codemirror/view";
import { syntaxTree } from "@codemirror/language";

const markClass = {
  StrongEmphasis: "md-bold",
  Emphasis: "md-italic",
  InlineCode: "md-code",
  Strikethrough: "md-strike",
  Highlight: "md-highlight",
};

const headingClass = {
  ATXHeading1: "md-h1",
  ATXHeading2: "md-h2",
  ATXHeading3: "md-h3",
  ATXHeading4: "md-h4",
  ATXHeading5: "md-h5",
  ATXHeading6: "md-h6",
  SetextHeading1: "md-h1",
  SetextHeading2: "md-h2",
};

const hideMarkTypes = new Set([
  "HeaderMark",
  "EmphasisMark",
  "CodeMark",
  "StrikethroughMark",
  "HighlightMark",
  "ListMark",
  "QuoteMark",
  "LinkMark",
]);

class LinkTextWidget extends WidgetType {
  constructor(label, href) {
    super();
    this.label = label;
    this.href = href;
  }
  eq(other) {
    return other instanceof LinkTextWidget && other.href === this.href && other.label === this.label;
  }
  toDOM() {
    const a = document.createElement("a");
    a.href = this.href || "#";
    a.target = "_blank";
    a.rel = "noreferrer noopener";
    a.textContent = this.label;
    a.className = "md-link-text";
    return a;
  }
  ignoreEvent() {
    return true;
  }
}

class CheckboxWidget extends WidgetType {
  constructor(checked, from, to, view) {
    super();
    this.checked = checked;
    this.from = from;
    this.to = to;
    this.view = view;
  }
  eq(other) {
    return other instanceof CheckboxWidget && other.checked === this.checked && other.from === this.from;
  }
  toDOM() {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = this.checked;
    input.className = "md-checkbox";
    input.addEventListener("change", () => {
      const innerFrom = this.from + 1;
      const innerTo = this.to - 1;
      this.view.dispatch({
        changes: { from: innerFrom, to: innerTo, insert: input.checked ? "x" : " " },
      });
    });
    return input;
  }
  ignoreEvent(event) {
    return event !== "change";
  }
}

function activeLineRange(state) {
  const sel = state.selection.main;
  const fromLine = state.doc.lineAt(sel.from);
  const toLine = state.doc.lineAt(sel.to);
  return { from: fromLine.from, to: toLine.to };
}

function buildDecorations(state, view) {
  const decorations = [];
  const active = activeLineRange(state);

  syntaxTree(state).iterate({
    enter(ref) {
      const { from, to, name } = ref;

      if (name === "TaskMarker") {
        if (from >= active.from && to <= active.to) return;
        const text = state.doc.sliceString(from, to);
        const checked = /\[x\]|\[X\]/.test(text);
        decorations.push(
          Decoration.replace({ widget: new CheckboxWidget(checked, from, to, view) }).range(from, to)
        );
        return;
      }

      if (hideMarkTypes.has(name) && to > from) {
        if (!(from >= active.from && to <= active.to)) {
          decorations.push(Decoration.replace({}).range(from, to));
        }
        return;
      }

      if (name === "Link") {
        if (from >= active.from && to <= active.to) return false;
        let firstMark = null, secondMark = null, urlNode = null;
        let child = ref.node.firstChild;
        while (child) {
          if (child.name === "LinkMark") {
            if (!firstMark) firstMark = child;
            else if (!secondMark) secondMark = child;
          } else if (child.name === "URL") {
            urlNode = child;
          }
          child = child.nextSibling;
        }
        if (firstMark && secondMark && urlNode) {
          const label = state.doc.sliceString(firstMark.to, secondMark.from);
          const href = state.doc.sliceString(urlNode.from, urlNode.to);
          decorations.push(
            Decoration.replace({ widget: new LinkTextWidget(label, href) }).range(from, to)
          );
          return false;
        }
        return;
      }

      if (markClass[name]) {
        decorations.push(Decoration.mark({ class: markClass[name] }).range(from, to));
        return;
      }
      if (headingClass[name]) {
        decorations.push(Decoration.mark({ class: headingClass[name] }).range(from, to));
        return;
      }
      if (name === "FencedCode" || name === "CodeBlock") {
        decorations.push(Decoration.mark({ class: "md-codeblock" }).range(from, to));
        return;
      }
      if (name === "Blockquote") {
        decorations.push(Decoration.mark({ class: "md-quote" }).range(from, to));
        return;
      }
      if (name === "ListItem") {
        if (ref.node.getChild("Task")) return;
        decorations.push(Decoration.mark({ class: "md-list-item" }).range(from, to));
        return;
      }
      if (name === "HorizontalRule") {
        decorations.push(Decoration.mark({ class: "md-hr" }).range(from, to));
        return;
      }
    },
  });

  return Decoration.set(decorations.sort((a, b) => a.from - b.from), true);
}

const decorationPlugin = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.view = view;
      this.decorations = buildDecorations(view.state, view);
    }
    update(update) {
      if (update.docChanged || update.viewportChanged || update.selectionSet) {
        this.decorations = buildDecorations(update.state, this.view);
      }
    }
  },
  {
    decorations: (v) => v.decorations,
  }
);

export const livePreview = decorationPlugin;
