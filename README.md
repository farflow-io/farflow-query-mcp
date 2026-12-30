# @farflow/query-mcp

Safe, read-only-by-default local **Model Context Protocol (MCP)** launcher for **Farflow Query** — letting **Claude Code, OpenAI Codex CLI, Gemini CLI, Cursor, VS Code (GitHub Copilot), Windsurf, Claude Desktop, Cline, Roo Code, Zed, Antigravity**, and any standard stdio MCP client inspect schemas and query your saved databases over local `stdio`.

- **Homepage & Docs:** https://farflow.io/query/mcp.html
- **npm package:** https://www.npmjs.com/package/@farflow/query-mcp
- **Official MCP Registry:** `io.farflow/query`

> Requires the native **Farflow Query** desktop app (macOS, Windows, Linux) from https://farflow.io/query/#download (or set `FARFLOW_QUERY_BIN`).

## Supported Database Engines (10)

PostgreSQL, MySQL / MariaDB, SQLite, DuckDB (plus instant Parquet/CSV/TSV/JSON preview), Redis / Valkey, MongoDB, ClickHouse, SQL Server, Oracle, and Turso / libSQL.

## Quick Setup

### Zero-config Launcher (`npx`)

```bash
npx -y @farflow/query-mcp --redact-pii
```

With options:

```bash
npx -y @farflow/query-mcp --connection "Dev Postgres" --redact-pii --timeout 15
```

### One-Click Install

- **Cursor:** `cursor://anysphere.cursor-deeplink/mcp/install?name=farflow-query&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIkBmYXJmbG93L3F1ZXJ5LW1jcCIsIi0tcmVkYWN0LXBpaSJdfQ%3D%3D`
- **VS Code / GitHub Copilot:** `vscode:mcp/install?%7B%22name%22%3A%22farflow-query%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22%40farflow%2Fquery-mcp%22%2C%22--redact-pii%22%5D%7D`
- **Claude Desktop (`.mcpb`):** Download `farflow-query.mcpb` from [Releases](https://github.com/farflow-io/farflow-query-mcp/releases/latest) and double-click to install.

### Claude Code

```bash
claude mcp add farflow-query -- npx -y @farflow/query-mcp --redact-pii
```

### OpenAI Codex CLI

```bash
codex mcp add farflow-query -- npx -y @farflow/query-mcp --redact-pii
```

### Gemini CLI

Add `-s user` to register globally in `~/.gemini/settings.json` instead of the current project.

```bash
gemini mcp add farflow-query -- npx -y @farflow/query-mcp --redact-pii
```

### Cursor, Windsurf, Cline, Roo Code, Antigravity & Claude Desktop (`mcpServers` JSON)

```json
{
  "mcpServers": {
    "farflow-query": {
      "command": "npx",
      "args": ["-y", "@farflow/query-mcp", "--connection", "Dev Postgres", "--redact-pii"]
    }
  }
}
```

### VS Code & GitHub Copilot (`.vscode/mcp.json`)

```json
{
  "servers": {
    "farflow-query": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@farflow/query-mcp", "--redact-pii"]
    }
  }
}
```

### Zed (`settings.json`)

```json
{
  "context_servers": {
    "farflow-query": {
      "command": "npx",
      "args": ["-y", "@farflow/query-mcp", "--redact-pii"]
    }
  }
}
```

### Any other stdio MCP client

Works with **JetBrains AI Assistant / Junie**, **OpenCode**, **Kiro**, **Continue**, and any MCP client that supports local stdio. Configure command `npx` with args `["-y", "@farflow/query-mcp", "--redact-pii"]` (or invoke `farflow-query --mcp --redact-pii` directly).

## Available MCP Tools (8)

| Tool | Access | Description |
| --- | --- | --- |
| `list_connections` | Read | Lists saved connections and exposed `--file` databases (never exposes secrets). |
| `list_databases` | Read | Lists accessible databases on a server connection. |
| `list_tables` | Read | Lists tables, views, collections, or key groups with optional filters. |
| `describe_table` | Read | Returns columns, types, indexes, foreign keys, and DDL. |
| `query` | Read-only | Runs a read-only SQL query or Redis command (respects `--redact-pii` and `--timeout`). |
| `explain_query` | Read-only | Returns `EXPLAIN` / `EXPLAIN QUERY PLAN` without modifying data. |
| `sample_rows` | Read-only | Previews sample rows (default 5, max 50) and total row count without writing SQL. |
| `execute` | Opt-in | Runs write/DDL statements only with `--allow-writes` (plus `--allow-production-writes` for production). |

### Resources & Prompts

- **Resource:** `farflow://connection/{id}/schema` — tables, views, and column types.
- **Prompts:** `explain-slow-query`, `safe-schema-review`.

## Safety Model

- **Read-only by default:** `query` rejects write/DDL statements before execution and uses read-only sessions where supported.
- **Double-gated writes:** `execute` requires `--allow-writes`, stays blocked on connections marked Read-Only, and requires `--allow-production-writes` for `production`-tagged connections.
- **OS Keychain credentials:** Passwords and SSH keys stay in Apple Keychain, Windows Credential Manager, or Linux Secret Service.
- **PII redaction (`--redact-pii`):** Masks sensitive columns (`password`, `token`, `secret`, `api_key`, `ssn`, `card_number`, etc.).
- **Local audit log:** Every tool call is recorded locally to `mcp-audit.jsonl` (`0600` on Unix, capped at 200 entries).

## License

MIT — Copyright (c) 2026 Farflow Technology Limited
