# File Cards Output Rule

When you finish creating, editing, or generating key deliverable files (such as reports, documents, scripts, plans, or modified source files) and are about to present your final response to the user, call the `show_file_cards` tool from the `file-cards` MCP server with the absolute paths of those key files.

Guidelines:
- Pass only the key files the user will want to open or inspect (avoid flooding with dozens of minor/internal temporary files).
- Use absolute local file paths in `files[].path`.
- Only call `show_file_cards` when the response actually involves concrete local files created, modified, or specifically requested to be located.
