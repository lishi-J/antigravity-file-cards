import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";
import { z } from "zod";

const ToggleAuxPaneResult = z
  .object({
    isError: z.boolean().optional(),
  })
  .passthrough();

const app = new App({ name: "File Cards", version: "1.0.0" }, {});

const listEl = document.getElementById("file-list");
let lastRenderKey = "";

function fileIconSvg(isDirectory) {
  if (isDirectory) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/></svg>`;
}

const folderBtnSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>`;

async function handleReveal(file, btn) {
  btn.disabled = true;
  try {
    await app.callServerTool({
      name: "reveal_in_explorer",
      arguments: { path: file.path },
    });
  } catch {
    // Silent per user preference
  } finally {
    btn.disabled = false;
  }
}

async function handlePreview(file, btn) {
  btn.disabled = true;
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
          btn.disabled = false;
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
    btn.disabled = false;
  }
}

function renderFiles(files) {
  if (!listEl) return;
  const key = JSON.stringify(files || []);
  if (key === lastRenderKey) return;
  lastRenderKey = key;

  if (!Array.isArray(files) || files.length === 0) {
    listEl.innerHTML = `<div class="empty">暂无可显示的文件</div>`;
    return;
  }

  listEl.innerHTML = "";
  for (const file of files) {
    const card = document.createElement("div");
    card.className = "file-card";

    const left = document.createElement("div");
    left.className = "file-left";
    left.title = file.path;

    const iconWrap = document.createElement("div");
    iconWrap.className = "file-icon";
    iconWrap.innerHTML = fileIconSvg(file.isDirectory);

    const meta = document.createElement("div");
    meta.className = "file-meta";

    const nameEl = document.createElement("div");
    nameEl.className = "file-name";
    nameEl.textContent = file.label || file.path;
    meta.appendChild(nameEl);

    if (file.description) {
      const descEl = document.createElement("div");
      descEl.className = "file-desc";
      descEl.textContent = file.description;
      meta.appendChild(descEl);
    }

    left.appendChild(iconWrap);
    left.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "file-actions";

    const revealBtn = document.createElement("button");
    revealBtn.type = "button";
    revealBtn.className = "btn";
    revealBtn.title = `在文件资源管理器中定位: ${file.path}`;
    revealBtn.innerHTML = `${folderBtnSvg}<span>打开所在文件夹</span>`;
    revealBtn.addEventListener("click", () => handleReveal(file, revealBtn));
    actions.appendChild(revealBtn);

    if (!file.isDirectory) {
      const previewBtn = document.createElement("button");
      previewBtn.type = "button";
      previewBtn.className = "btn";
      previewBtn.title = "打开预览";
      previewBtn.textContent = "打开预览";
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
      description: f.description || "",
      isDirectory: false,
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
};

await app.connect();
const ctx = app.getHostContext();
if (ctx?.theme) applyDocumentTheme(ctx.theme);
if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
