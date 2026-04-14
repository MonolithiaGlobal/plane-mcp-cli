# monoplane

CLI for [Plane](https://plane.so) project management — works with Plane Cloud and self-hosted instances.

## Install

```bash
npm install -g monoplane
```

Or download a binary from [GitHub Releases](https://github.com/YOUR_USERNAME/monoplane/releases).

## Quick Start

```bash
# 1. Register your Plane instance
monoplane instance add

# 2. Verify authentication
monoplane me

# 3. Start managing projects
monoplane project list
monoplane issue list <project-id>
monoplane issue create <project-id> -n "Fix login bug" -p high
```

## Configuration

Config is stored at `~/.config/monoplane/config.toml`.

### Multi-Instance Support

Manage multiple Plane instances (cloud + self-hosted):

```bash
# Add instances
monoplane instance add -n work -u plane.mycompany.com -k plane_api_xxx -w my-workspace
monoplane instance add -n cloud -u api.plane.so -k plane_api_yyy -w my-cloud-ws

# Switch between them
monoplane instance switch cloud
monoplane instance list
```

### Output Format

```bash
# Default is table; switch to JSON globally
monoplane config set defaults.output json

# Or per-command
monoplane project list --json
```

## Commands

### Auth & Config

| Command | Description |
|---------|-------------|
| `monoplane auth login` | Set API key for active instance |
| `monoplane auth status` | Show authentication status |
| `monoplane me` | Show current user |
| `monoplane instance add` | Register a new Plane instance |
| `monoplane instance list` | List all configured instances |
| `monoplane instance switch <name>` | Switch active instance |
| `monoplane instance remove <name>` | Remove an instance |
| `monoplane instance update <name>` | Update instance settings |
| `monoplane config set <key> <value>` | Set a config value |
| `monoplane config get [key]` | Show config values |

### Projects

```bash
monoplane project list
monoplane project create -n "My Project" -i PROJ
monoplane project view <project-id>
monoplane project update <project-id> -n "New Name"
monoplane project delete <project-id>
monoplane project archive <project-id>
monoplane project unarchive <project-id>
```

### Work Items (Issues)

```bash
monoplane issue list <project-id>
monoplane issue create <project-id> -n "Fix bug" -p high -a <user-id>
monoplane issue view <project-id> <issue-id>
monoplane issue update <project-id> <issue-id> -p medium -s <state-id>
monoplane issue delete <project-id> <issue-id>
monoplane issue search <project-id> -q "login"
```

### States & Labels

```bash
monoplane state list <project-id>
monoplane state create <project-id> -n "In Review" -c "#f39c12" -g started
monoplane label list <project-id>
monoplane label create <project-id> -n "bug" -c "#ff0000"
```

### Cycles & Modules

```bash
monoplane cycle list <project-id>
monoplane cycle create <project-id> -n "Sprint 1" --start-date 2024-01-01 --end-date 2024-01-14
monoplane cycle add-issue <project-id> <cycle-id> -i <issue-id-1> <issue-id-2>

monoplane module list <project-id>
monoplane module create <project-id> -n "Auth Module" -s in-progress
monoplane module add-issue <project-id> <module-id> -i <issue-id>
```

### Comments & Activity

```bash
monoplane comment list <project-id> <issue-id>
monoplane comment create <project-id> <issue-id> -m "Looks good!"
monoplane activity list <project-id> <issue-id>
```

### Pages

```bash
monoplane page list                          # Workspace pages
monoplane page list --project <project-id>   # Project pages
monoplane page create -n "Meeting Notes"
```

### Members & Invitations

```bash
monoplane member list
monoplane member list --project <project-id>
monoplane invitation list
monoplane invitation create -e user@example.com -r 15
```

### Customers

```bash
monoplane customer list
monoplane customer create -n "Acme Corp" -e contact@acme.com
```

### Custom Properties & Types

```bash
monoplane property list
monoplane property create -n "Severity" -t select
monoplane type list
```

### Estimates

```bash
monoplane estimate list <project-id>
monoplane estimate create <project-id> -n "Story Points" -t points
```

### Intake Issues

```bash
monoplane intake list <project-id>
monoplane intake create <project-id> -n "Feature request from customer"
monoplane intake update <project-id> <intake-id> -s 1   # Accept
```

### Attachments

```bash
monoplane attachment list <project-id> <issue-id>
monoplane attachment upload <project-id> <issue-id> ./screenshot.png
monoplane attachment delete <project-id> <issue-id> <attachment-id>
```

## Shell Completions

```bash
# Bash
eval "$(monoplane completion bash)"

# Zsh
eval "$(monoplane completion zsh)"

# Fish
monoplane completion fish > ~/.config/fish/completions/monoplane.fish
```

## Self-Hosted Instances

Monoplane works with any Plane deployment. Just provide your domain:

```bash
monoplane instance add -n selfhosted -u plane.internal.company.com -k <key> -w <workspace>
```

The CLI auto-detects the protocol (tries HTTPS first, falls back to HTTP) and appends the API path (`/api/v1`).

## Global Flags

| Flag | Description |
|------|-------------|
| `--json` | Output as JSON (overrides config default) |
| `--cursor <cursor>` | Pagination cursor for list commands |
| `--per-page <n>` | Results per page (1-100) |
| `-h, --help` | Show help |
| `-V, --version` | Show version |

## License

[AGPL-3.0](LICENSE)
