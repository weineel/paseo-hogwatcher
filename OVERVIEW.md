Hogwatcher tracks CPU and resident memory usage by Paseo session and workspace. It surfaces residual or idle background processes so you can inspect or stop them from a modal or full screen.

## How it works

Hogwatcher runs a platform-specific process inspector on the Paseo daemon host:

- **macOS**: reads processes for the current user with `ps` and `lsof`. Collects environment variables, working directory, listening TCP ports, log output age, exact start time (`lstart`), and POSIX states.
- **Linux**: reads `/proc` directly (`/proc/<pid>/stat`, `cmdline`, `environ`, `cwd`, `fd`, and `/proc/net/tcp{,6}`). Requires no external binaries.
- **Windows**: process attribution is not yet supported because per-process session environment and working directory inspection are unavailable, so Windows hosts report an unsupported capability status.

Attributed processes appear inside **Session Processes**:

- **Residual processes**: closed or archived sessions appear first. Bulk Kill asks for confirmation, lists the target count and warns when stopping a parent may affect other children. Unrecognized sessions stay outside bulk actions.
- **Active workspaces**: open an agent or terminal with its arrow. The workspace arrow chooses the first matching agent in tab order, then the first matching terminal, then the workspace. Terminal attribution checks the inherited `PASEO_TERMINAL_ID` and workspace against the host's live terminals. Unverified processes have no terminal shortcut.
- **TCP ports**: select listening or non-listening processes, type exact ports separated by commas, or click a port to toggle its filter. Muted parents provide context. Only matching rows count toward filtered totals and bulk actions. Closing the monitor clears the filter.
- **Process Details**: click any process row to view its hierarchy, PID, parent PID, uptime, state, ports, log output age, and attribution, copy the full command or an OS-specific terminal inspect command (`ps -ww ...`), or add a rule via **Whitelist Process**.
- **Scoping**: filter by **All**, **Project**, **Workspace**, or **Session** from the scope bar or by clicking a project tab. Clicking a workspace row badge opens **Session Processes** pre-scoped to that workspace.
- **Idle and stuck detection**: checks delta CPU across scans, two-sample hung I/O, job-control stop (`T`), zombies (`Z`), and redirected log age. Active TCP listeners (and their parent wrappers), interactive prompt shells, live attached MCP/LSP servers, OS-managed services (`launchd` / systemd), direct agent roots, and configured exempt patterns (including `port:<n>` rules) are skipped.
- **Investigator agent**: clicking the inspect icon opens a confirmation modal with a model picker. The spawned agent inspects the process read-only and recommends keep or stop.
- **Optional agent tool (`hogwatcher_processes`)**: off by default. Enable under **Settings -> Plugins -> Hogwatcher** to give interactive agents read-only, workspace-scoped process lookup.
- **Sidebar footer and workspace badges**: shows total memory and residual counts in the sidebar footer, plus clickable memory/CPU and lingering badges on workspace rows.

## Setup

- Requires Paseo `0.20.2` or later.
- Supported on macOS and Linux daemon hosts (Windows reports unsupported until session attribution is available).
- Default shortcut: `Cmd+Option+Shift+P` on macOS (`Ctrl+Alt+Shift+P` on Linux). Rebind under **Settings -> Shortcuts -> Hogwatcher**.
- Configure idle threshold, exempt/hide pattern lists (substring or `/regex/`, with optional `port:<n>` qualifiers), workspace badge memory/CPU thresholds, agent tool opt-in, and default investigator settings under **Settings -> Plugins -> Hogwatcher**.

## Capabilities, data access, and limitations

- Local process scanning runs on the Paseo daemon host and sends no data to external servers by itself.
- Starting an **Investigator agent** or enabling `hogwatcher_processes` sends process metadata (PIDs, command lines, and working directories) to the selected model provider. Command lines can contain sensitive flags or tokens; add sensitive utilities to **Hide completely**.
- Investigator prompts instruct the agent to inspect read-only without stopping processes. Hard enforcement depends on the session mode you pick (such as `plan` or `read-only`) in **Settings -> Plugins -> Hogwatcher**.
- Stop verifies PID and process start time before signaling. Bulk actions exclude the plugin itself, the Paseo host tree, unrecognized sessions, zombies, and working-directory-only matches.
- Memory figures report resident set size (RSS), which can overcount shared pages across sibling worker processes compared to OS activity monitors.
