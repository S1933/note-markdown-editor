const STORAGE_KEY = "note";
const DEBOUNCE_MS = 400;

const mount = document.getElementById("editor");
let saveTimer = null;
let lastSavedText = null;
let editorHandle = null;
let suppressChange = false;

function scheduleSave(text) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => save(text), DEBOUNCE_MS);
}

async function save(text) {
  try {
    await browser.storage.local.set({
      [STORAGE_KEY]: text,
      updatedAt: Date.now(),
    });
    lastSavedText = text;
  } catch (err) {
    console.error("storage.local.set failed:", err);
  }
}

async function init() {
  let note = "";
  try {
    const data = await browser.storage.local.get(STORAGE_KEY);
    note = data && typeof data[STORAGE_KEY] === "string" ? data[STORAGE_KEY] : "";
  } catch (err) {
    console.error("storage.local.get failed:", err);
  }
  lastSavedText = note;

  editorHandle = NoteMarkdownEditor.createEditor(mount, note, (text) => {
    if (suppressChange) return;
    scheduleSave(text);
  });

  document.getElementById("toolbar").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-cmd]");
    if (!btn || !editorHandle) return;
    const cmd = editorHandle.commands[btn.dataset.cmd];
    if (cmd) {
      cmd(editorHandle.view);
      editorHandle.view.focus();
    }
  });
}

browser.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !changes[STORAGE_KEY]) return;
  const newText = changes[STORAGE_KEY].newValue;
  if (typeof newText === "string" && newText !== lastSavedText && editorHandle) {
    lastSavedText = newText;
    suppressChange = true;
    editorHandle.setDoc(newText);
    suppressChange = false;
  }
});

init();
