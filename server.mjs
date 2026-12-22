import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_URI = "ui://file-cards/app.html";
const APP_HTML_PATH = fs.existsSync(path.join(__dirname, "app.html"))
  ? path.join(__dirname, "app.html")
  : path.join(__dirname, "dist", "app.html");

function normalizeInputPath(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return "";
  let p = rawPath.trim();
  if (p.startsWith("file://")) {
    try {
      p = fileURLToPath(p);
    } catch {
      p = p.replace(/^file:\/\/\/?/, "");
    }
  }
  return path.resolve(p);
}

function inspectPath(rawPath) {
  const absPath = normalizeInputPath(rawPath);
  let exists = false;
  let isDirectory = false;
  try {
    const stat = fs.statSync(absPath);
    exists = true;
    isDirectory = stat.isDirectory();
  } catch {
    exists = false;
  }
  const uri = absPath ? pathToFileURL(absPath).href : "";
  const basename = path.basename(absPath) || absPath;
  const dir = path.dirname(absPath);
  const ext = isDirectory ? "" : path.extname(absPath).toLowerCase();
  return { absPath, exists, isDirectory, uri, basename, dir, ext };
}

function revealInExplorer(rawPath) {
  const info = inspectPath(rawPath);
  if (!info.absPath) {
    return { ok: false, message: "文件路径为空" };
  }

  let targetPath = info.absPath;
  let selectFile = info.exists && !info.isDirectory;

  if (!info.exists) {
    if (info.dir && fs.existsSync(info.dir)) {
      targetPath = info.dir;
      selectFile = false;
    } else {
      return { ok: false, message: `路径不存在: ${info.absPath}` };
    }
  }

  if (process.platform === "win32") {
    const safePath = targetPath.replace(/"/g, "");
    const args = selectFile ? [`/select,"${safePath}"`] : [`"${safePath}"`];
    const child = spawn("explorer.exe", args, {
      detached: true,
      stdio: "ignore",
      windowsVerbatimArguments: true,
    });
    child.unref();
    return {
      ok: true,
      message: selectFile ? "已在文件资源管理器中定位文件" : "已打开所在文件夹",
    };
  }

  if (process.platform === "darwin") {
    const args = selectFile ? ["-R", targetPath] : [targetPath];
    const child = spawn("open", args, { detached: true, stdio: "ignore" });
    child.unref();
    return { ok: true, message: "已在 Finder 中打开" };
  }

  const openDir = selectFile ? path.dirname(targetPath) : targetPath;
  const child = spawn("xdg-open", [openDir], { detached: true, stdio: "ignore" });
  child.unref();
  return { ok: true, message: "已在文件管理器中打开" };
}

function openWithDefaultApp(rawPath) {
  const info = inspectPath(rawPath);
  if (!info.absPath || !info.exists) {
    return { ok: false, message: `文件不存在: ${info.absPath || rawPath}` };
  }

  if (process.platform === "win32") {
    const child = spawn(
      "powershell.exe",
      [
        "-NoProfile",
        "-WindowStyle",
        "Hidden",
        "-Command",
        "Start-Process -LiteralPath $env:FILE_CARDS_TARGET",
      ],
      {
        detached: true,
        stdio: "ignore",
        windowsHide: true,
        env: { ...process.env, FILE_CARDS_TARGET: info.absPath },
      }
    );
    child.unref();
    return { ok: true, message: "已使用系统默认程序打开" };
  }

  const cmd = process.platform === "darwin" ? "open" : "xdg-open";
  const child = spawn(cmd, [info.absPath], { detached: true, stdio: "ignore" });
  child.unref();
  return { ok: true, message: "已使用系统默认程序打开" };
}

const server = new Server(
  {
    name: "file-cards",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: APP_URI,
        name: "File Cards UI",
        description:
          "Interactive inline file cards with Reveal in File Explorer, Open Preview, and Open with Default App buttons.",
        mimeType: "text/html;profile=mcp-app",
        _meta: {
          ui: { prefersBorder: false },
          "com.google.antigravity/ui": { scrollable: false },
        },
      },
    ],
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  if (request.params.uri !== APP_URI) {
    throw new Error(`Unknown resource URI: ${request.params.uri}`);
  }
  const html = fs.readFileSync(APP_HTML_PATH, "utf8");
  return {
    contents: [
      {
        uri: APP_URI,
        mimeType: "text/html;profile=mcp-app",
        text: html,
        _meta: {
          ui: { prefersBorder: false },
          "com.google.antigravity/ui": { scrollable: false },
        },
      },
    ],
  };
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "show_file_cards",
        title: "Show file cards",
        description:
          "Render interactive file cards inline in the chat with quick buttons to reveal each file in Windows File Explorer, open preview in Antigravity, or open with the default system app.",
        inputSchema: {
          type: "object",
          properties: {
            files: {
              type: "array",
              description: "List of files or folders to render as interactive cards.",
              items: {
                type: "object",
                properties: {
                  path: {
                    type: "string",
                    description: "Absolute local file or directory path.",
                  },
                  label: {
                    type: "string",
                    description: "Optional display filename (defaults to basename).",
                  },
                  description: {
                    type: "string",
                    description: "Optional short note shown under the filename.",
                  },
                },
                required: ["path"],
              },
              minItems: 1,
            },
          },
          required: ["files"],
        },
        _meta: {
          ui: {
            resourceUri: APP_URI,
          },
        },
      },
      {
        name: "reveal_in_explorer",
        title: "Reveal in File Explorer",
        description: "Open Windows File Explorer and highlight the target file or folder.",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "Absolute local path to reveal.",
            },
          },
          required: ["path"],
        },
        _meta: {
          ui: {
            visibility: ["app"],
          },
        },
      },
      {
        name: "open_default_app",
        title: "Open with Default App",
        description: "Open the target file using the operating system default application.",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "Absolute local path to open.",
            },
          },
          required: ["path"],
        },
        _meta: {
          ui: {
            visibility: ["app"],
          },
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  if (name === "show_file_cards") {
    const rawFiles = Array.isArray(args.files) ? args.files : [];
    const normalized = rawFiles
      .filter((item) => item && typeof item.path === "string" && item.path.trim())
      .map((item) => {
        const info = inspectPath(item.path);
        return {
          path: info.absPath,
          uri: info.uri,
          label: item.label?.trim() || info.basename,
          description: item.description?.trim() || "",
          dir: info.dir,
          ext: info.ext,
          exists: info.exists,
          isDirectory: info.isDirectory,
        };
      });

    const summary =
      normalized.length > 0
        ? `Displayed ${normalized.length} file card(s): ${normalized.map((f) => f.label).join(", ")}`
        : "No valid file paths provided.";

    return {
      content: [{ type: "text", text: summary }],
      structuredContent: { files: normalized },
    };
  }

  if (name === "reveal_in_explorer") {
    const res = revealInExplorer(args.path);
    return {
      isError: !res.ok,
      content: [{ type: "text", text: res.message }],
      structuredContent: res,
    };
  }

  if (name === "open_default_app") {
    const res = openWithDefaultApp(args.path);
    return {
      isError: !res.ok,
      content: [{ type: "text", text: res.message }],
      structuredContent: res,
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

const transport = new StdioServerTransport();
await server.connect(transport);
