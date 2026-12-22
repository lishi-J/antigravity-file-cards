import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";

// Lightweight validator compatible with MCP SDK's safeParse contract (avoids bundling full zod).
const ToggleAuxPaneResult = {
  safeParse: (data) => ({ success: true, data }),
};

const I18N = {
  zh: {
    reveal: "打开所在文件夹",
    preview: "打开预览",
    moved: "已移动",
    copyPath: "复制路径",
    copied: "已复制",
    empty: "暂无可显示的文件",
    revealTitle: (p) => `在文件资源管理器中定位: ${p}`,
    previewTitle: "打开预览",
  },
  en: {
    reveal: "Reveal in Folder",
    preview: "Preview",
    moved: "Moved",
    copyPath: "Copy path",
    copied: "Copied",
    empty: "No files to display",
    revealTitle: (p) => `Reveal in file manager: ${p}`,
    previewTitle: "Open preview",
  },
};

const app = new App({ name: "File Cards", version: "1.1.0" }, {});

const listEl = document.getElementById("file-list");
let currentLocale = /^zh/i.test(navigator.language || "") ? "zh" : "en";
let currentFiles = null;
let lastRenderKey = "";

function t() {
  return I18N[currentLocale] || I18N.en;
}

function setLocale(rawLocale) {
  if (typeof rawLocale !== "string" || !rawLocale) return;
  const next = /^zh/i.test(rawLocale) ? "zh" : "en";
  if (next !== currentLocale) {
    currentLocale = next;
    if (currentFiles) renderFiles(currentFiles);
  }
}

function fileIconSvg(isDirectory) {
  if (isDirectory) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.6c.7 0 1.3.3 1.7.9l1 1.2c.4.5 1 .9 1.7.9h5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Z" fill="currentColor" fill-opacity="0.14"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8.5L14.5 3Z" fill="currentColor" fill-opacity="0.12"/><path d="M14 3v4.5A1.5 1.5 0 0 0 15.5 9H19"/><path d="M9 13h6"/><path d="M9 16.5h4"/></svg>`;
}

const folderBtnSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h3.8a2 2 0 0 1 1.5.7l1.2 1.4a2 2 0 0 0 1.5.7H19a2 2 0 0 1 2 2v1"/><path d="M3 10h16.5a1.5 1.5 0 0 1 1.45 1.88l-1.35 5.2A2 2 0 0 1 17.66 19H5a2 2 0 0 1-2-2v-7Z"/></svg>`;
const copySvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const checkSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

async function handleReveal(file, btn) {
  if (btn) btn.disabled = true;
  try {
    await app.callServerTool({
      name: "reveal_in_explorer",
      arguments: { path: file.path },
    });
  } catch {
    // Silent per user preference
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handlePreview(file, btn) {
  if (btn) btn.disabled = true;
  try {
    if (file.uri && !file.isDirectory) {
      try {
        const res = await app.request(
          {
            method: "com.google.antigravity/toggle-aux-pane",
            params: { tabType: "fileView", uri: file.uri },
          },
          ToggleAuxPaneResult
        );
        if (!res?.isError) {
          if (btn) btn.disabled = false;
          return;
        }
      } catch {
        // Fallback to default app if aux pane preview is unavailable
      }
    }
    await app.callServerTool({
      name: "open_default_app",
      arguments: { path: file.path },
    });
  } catch {
    // Silent per user preference
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderFiles(files) {
  if (!listEl) return;
  currentFiles = files;
  const key = `${currentLocale}:${JSON.stringify(files || [])}`;
  if (key === lastRenderKey) return;
  lastRenderKey = key;

  const strings = t();

  if (!Array.isArray(files) || files.length === 0) {
    listEl.innerHTML = `<div class="empty">${strings.empty}</div>`;
    return;
  }

  listEl.innerHTML = "";
  for (const file of files) {
    const isMissing = file.exists === false;

    const card = document.createElement("div");
    card.className = isMissing ? "file-card is-missing" : "file-card";

    const left = document.createElement("div");
    left.className = "file-left";

    const iconWrap = document.createElement("div");
    iconWrap.className = "file-icon";
    iconWrap.innerHTML = fileIconSvg(file.isDirectory);

    const nameBtn = document.createElement("button");
    nameBtn.type = "button";
    nameBtn.className = "file-name";
    nameBtn.title = file.path;
    nameBtn.textContent = file.label || file.path;
    nameBtn.addEventListener("click", () => {
      if (file.isDirectory || isMissing) {
        handleReveal(file);
      } else {
        handlePreview(file);
      }
    });

    left.appendChild(iconWrap);
    left.appendChild(nameBtn);

    if (isMissing) {
      const badge = document.createElement("span");
      badge.className = "badge-moved";
      badge.textContent = strings.moved;
      left.appendChild(badge);
    }

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.title = strings.copyPath;
    copyBtn.setAttribute("aria-label", strings.copyPath);
    copyBtn.innerHTML = copySvg;
    let resetTimer = null;
    copyBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const ok = await copyText(file.path);
      if (!ok) return;
      copyBtn.innerHTML = checkSvg;
      copyBtn.classList.add("copied");
      copyBtn.title = strings.copied;
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.innerHTML = copySvg;
        copyBtn.classList.remove("copied");
        copyBtn.title = strings.copyPath;
      }, 1400);
    });
    left.appendChild(copyBtn);

    const actions = document.createElement("div");
    actions.className = "file-actions";

    const revealBtn = document.createElement("button");
    revealBtn.type = "button";
    revealBtn.className = "btn";
    revealBtn.title = strings.revealTitle(file.path);
    revealBtn.innerHTML = `${folderBtnSvg}<span>${strings.reveal}</span>`;
    revealBtn.addEventListener("click", () => handleReveal(file, revealBtn));
    actions.appendChild(revealBtn);

    if (!file.isDirectory && !isMissing) {
      const previewBtn = document.createElement("button");
      previewBtn.type = "button";
      previewBtn.className = "btn";
      previewBtn.title = strings.previewTitle;
      previewBtn.textContent = strings.preview;
      previewBtn.addEventListener("click", () => handlePreview(file, previewBtn));
      actions.appendChild(previewBtn);
    }

    card.appendChild(left);
    card.appendChild(actions);
    listEl.appendChild(card);
  }
}

app.ontoolinput = ({ arguments: args }) => {
  if (args && Array.isArray(args.files)) {
    const preview = args.files.map((f) => ({
      path: f.path || "",
      label: f.label || (f.path ? f.path.split(/[\\/]/).pop() : ""),
      isDirectory: false,
      exists: true,
      uri: "",
    }));
    renderFiles(preview);
  }
};

app.ontoolresult = (result) => {
  const files = result?.structuredContent?.files;
  if (Array.isArray(files)) {
    renderFiles(files);
  }
};

app.onhostcontextchanged = (ctx) => {
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  if (ctx?.locale) setLocale(ctx.locale);
};

await app.connect();
const ctx = app.getHostContext();
if (ctx?.theme) applyDocumentTheme(ctx.theme);
if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
if (ctx?.locale) setLocale(ctx.locale);
