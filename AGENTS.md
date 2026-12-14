# AGENTS.md — Decky Battery Alert

Guide for agents (Claude, Codex, Copilot) working in this repository.

## Development environment

- Host: Windows (user `josev`), PowerShell 5.1.
  - PowerShell 5.1 **does not accept `&&`** or Linux commands: run everything inside WSL.
- WSL: **Ubuntu 24.04** distribution, user `aidem1262`.
  - Plain `wsl` may open another distribution (Docker Desktop: logs in as `root`,
    no `git`, Windows at `/mnt/host/c`). Always use:
    `wsl -d Ubuntu-24.04 -u aidem1262`
    (or make it the default with `wsl --set-default Ubuntu-24.04`).
  - Expected prompt: `aidem1262@Aidem:~$`.
- Project: `/home/aidem1262/Proyectos/decky-battery-alert`
  (from Windows: `\\wsl.localhost\Ubuntu-24.04\home\aidem1262\Proyectos\decky-battery-alert`).
- Windows drive from WSL: `/mnt/c/Users/josev/` (Downloads: `/mnt/c/Users/josev/Downloads/`).
- Tools: Node.js 22, pnpm 9, Python 3.12, git and `gh` with GitHub credentials already set up in WSL.
  - Node.js and pnpm are installed with **nvm** (`~/.nvm`), which only loads in interactive
    shells. With `bash -lc` or `bash -c` they fail with `command not found`.
    Run Node commands with `bash -ic`:
    `wsl -d Ubuntu-24.04 -u aidem1262 -- bash -ic "cd ~/Proyectos/decky-battery-alert && pnpm run build"`

## Repository

- Remote: `https://github.com/Aidem12/decky-battery-alert.git` (`origin`).
- Working branch: `feature/settings-ui` (kept in sync with `origin`).
- Other branches: `main` (default; changes arrive through pull requests with a merge commit),
  `feature/battery-monitor` (backend).
- Do not merge into `main`, publish releases or force push without authorization.
- Small commits using Conventional Commits.
- Write code, comments, documentation and commit messages in English.
  User-facing text goes in `src/i18n.ts` in every supported language.

## Structure

- `src/index.tsx`: React panel and notifications (`toaster.toast` from `@decky/api`).
- `src/i18n.ts`: panel and toast text in 10 languages (en, es, pt, fr, de, it, ru, zh, ja, ko).
  The language follows Steam; without a translation, English is used. All new text goes in every language.
- `main.py`: Decky API and monitoring loop; emits the `battery_alert` event.
- `backend/`: `battery.py`, `monitor.py` (thresholds/hysteresis), `service.py`, `settings.py`, `estimator.py`.
- `tools/package.py`: builds the installable ZIP in `out/` (uses `dist/index.js`: run `pnpm run build` first).
- `tests/`: Python tests + `tests/notifications.test.mjs` (built frontend with a simulated Decky).
- `docs/agent-context.md`: progress, decisions and open items.

## Notification events

`battery_alert(event, capacity, target, minutes, duration)` with `event` in:
`early_low_battery`, `low_battery`, `early_charging`, `charging`, `test`.
`minutes` is the time until `target`, except for `low_battery`, where it is the time until 0%.
`duration` is how long the toast stays on screen, in seconds (`toast_duration` setting, 3–30, default 8).
`test_notification(kind)` emits any of these events with sample values after 5 s.

## Validation

Run in an interactive shell (`bash -ic`) so nvm loads `node` and `pnpm`.

```bash
python3 -m unittest discover -s tests -v
python3 -m py_compile main.py backend/*.py
pnpm exec tsc --noEmit
pnpm run build
node --test tests/notifications.test.mjs
git diff --check
```

Do not claim something was validated on a Steam Deck if it was only tested in WSL.

## Releases

- Version in `package.json`; tag `vX.Y.Z` on `main`.
- Build the asset from `main` with `pnpm run build` and `python3 tools/package.py`, then attach
  `out/decky-battery-alert-vX.Y.Z.zip` to the GitHub release.
- A published version is not re-released: bump the version for new changes.

## Working rules

- Check `git status --short` and the current branch before changing anything; no destructive operations.
- Focused queries (`rg`, `sed`, `git diff`); exclude `node_modules`, `dist` and caches.
- Do not change power settings: the plugin only notifies.
- No external services, telemetry or credentials in the configuration.
- When giving commands to the user: say they go in the Ubuntu (WSL) terminal, not in PowerShell.
