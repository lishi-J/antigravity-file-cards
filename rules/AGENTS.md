# File Cards Output Rule

When you finish creating, editing, or generating key deliverable files (such as reports, documents, scripts, plans, or modified source files), call the `show_file_cards` tool from the `file-cards` MCP server with the absolute paths of those key files.

Placement & Guidelines:
- **Place cards at the bottom (or inline after the relevant section), never stacked at the very top**: Write your complete explanation/summary text to the user FIRST, and invoke `show_file_cards` AFTER your main text (so the cards render cleanly below your reply instead of piling up above it). Once `show_file_cards` returns, do not repeat the summary—reply with only a minimal closing line if needed.
- Pass only the key files the user will want to open or inspect (avoid flooding with dozens of minor/internal temporary files).
- Use absolute local file paths in `files[].path`.
- Only call `show_file_cards` when the response actually involves concrete local files created, modified, or specifically requested to be located.
