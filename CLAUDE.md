# Monoplane CLI

A CLI tool for [Plane](https://plane.so) project management — compatible with Plane Cloud and self-hosted instances.

## Project Overview

- **Binary name:** `monoplane`
- **Runtime:** Node.js / TypeScript
- **Distribution:** npm package (`monoplane`) + GitHub releases
- **License:** AGPL-3.0 (matches Plane's license)
- **Target users:** Developers and admins managing Plane workspaces from the terminal

## Tech Stack

- **Language:** TypeScript (strict mode)
- **CLI framework:** Commander.js
- **HTTP client:** undici (Node.js built-in fetch)
- **Output:** cli-table3 (tables) + JSON
- **Config:** TOML via @iarna/toml — stored at `~/.config/monoplane/config.toml`
- **Build:** tsup (esbuild-based bundler)
- **Package manager:** npm

## Architecture

```
src/
  bin.ts              # Entry point
  commands/           # One file per resource group (project.ts, issue.ts, etc.)
  lib/
    client.ts         # API client (auth, rate limiting, pagination)
    config.ts         # Config file management, multi-instance support
    output.ts         # Table/JSON output formatter
    url.ts            # Domain auto-detection (protocol, API path resolution)
  types/              # TypeScript interfaces matching Plane API responses
```

## Conventions

- **Command style:** GitHub CLI style — `monoplane <resource> <action> [args] [flags]`
- **Output:** Table by default, `--json` flag for JSON. Configurable default in config.
- **Errors:** Write to stderr, exit with non-zero code. Never swallow errors silently.
- **API paths:** All under `/api/v1/` — the client prepends this to the instance base URL.
- **IDs:** Accept both full UUIDs and short prefixes where possible.

## Key Design Decisions

- **Multi-instance:** Users can register multiple Plane instances and switch between them. One is always "active".
- **Domain auto-detection:** User provides just the domain (e.g., `plane.mycompany.com`). CLI probes `https://` first, falls back to `http://`, and appends `/api/v1/`.
- **Plane Cloud compatibility:** `api.plane.so` is treated as a first-class instance.
- **MCP integration planned:** This CLI is designed to later be wrapped as an MCP server for Claude.

## Commands

```
monoplane auth login          # Add/update API key for active instance
monoplane instance add        # Register a new Plane instance
monoplane instance list       # List all configured instances
monoplane instance switch     # Switch active instance
monoplane instance remove     # Remove an instance
monoplane config set <k> <v>  # Set config value
monoplane config get <k>      # Get config value
monoplane me                  # Show current authenticated user

monoplane project list|create|view|update|delete|archive|unarchive
monoplane issue list|create|view|update|delete|search
monoplane state list|create|view|update|delete
monoplane label list|create|view|update|delete
monoplane cycle list|create|view|update|delete|add-issue|remove-issue|archive|unarchive
monoplane module list|create|view|update|delete|add-issue|remove-issue|archive|unarchive
monoplane comment list|create|view|update|delete
monoplane activity list|view
monoplane page list|create|view
monoplane member list|view
monoplane invitation list|create|view|update|delete
monoplane customer list|create|view|update|delete
monoplane property list|create|view|update|delete
monoplane estimate list|create|view|update|delete
monoplane intake list|create|view|update|delete
monoplane attachment list|upload|delete
```

## Development

```bash
npm install           # Install dependencies
npm run build         # Build with tsup
npm run dev           # Watch mode
npm run lint          # ESLint
npm link              # Link for local testing → `monoplane` available globally
```

## Commit Conventions

- Commit after each logical unit of work (each task)
- Conventional commit messages: `feat:`, `fix:`, `chore:`, `docs:`
- Keep commits atomic — one concern per commit

## API Reference

- Plane API docs: https://developers.plane.so/api-reference/introduction
- Base URL: `/api/v1/`
- Auth: `X-API-Key` header
- Rate limit: 60 req/min
- Pagination: cursor-based (`cursor`, `per_page`)
- Detailed endpoint research in `docs/api-research.md`
