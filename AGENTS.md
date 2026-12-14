# AGENTS.md — Decky Battery Alert

Guía para agentes (Claude, Codex, Copilot) que trabajen en este repositorio.

## Entorno de desarrollo

- Host: Windows (usuario `josev`), PowerShell 5.1.
  - PowerShell 5.1 **no acepta `&&`** ni comandos de Linux: todo se ejecuta dentro de WSL.
- WSL: distribución **Ubuntu 24.04**, usuario `aidem1262`.
  - `wsl` a secas puede abrir otra distribución (Docker Desktop: entra como `root`,
    sin `git`, con Windows en `/mnt/host/c`). Usar siempre:
    `wsl -d Ubuntu-24.04 -u aidem1262`
    (o fijarla con `wsl --set-default Ubuntu-24.04`).
  - Indicador correcto: `aidem1262@Aidem:~$`.
- Proyecto: `/home/aidem1262/Proyectos/decky-battery-alert`
  (desde Windows: `\\wsl.localhost\Ubuntu-24.04\home\aidem1262\Proyectos\decky-battery-alert`).
- Disco de Windows desde WSL: `/mnt/c/Users/josev/` (Descargas: `/mnt/c/Users/josev/Downloads/`).
- Herramientas: Node.js 22, pnpm 9, Python 3.12, git con credenciales de GitHub ya configuradas en WSL.
  - Node.js y pnpm están instalados con **nvm** (`~/.nvm`), que solo se carga en shells
    interactivos. Con `bash -lc` o `bash -c` fallan con `command not found`.
    Ejecutar los comandos de Node con `bash -ic`:
    `wsl -d Ubuntu-24.04 -u aidem1262 -- bash -ic "cd ~/Proyectos/decky-battery-alert && pnpm run build"`

## Repositorio

- Remoto: `https://github.com/Aidem12/decky-battery-alert.git` (`origin`).
- Rama de trabajo: `feature/settings-ui` (sincronizada con `origin`).
- Otras ramas: `main` (principal, PR #1 ya fusionado), `feature/battery-monitor` (backend).
- No fusionar con `main`, publicar releases ni hacer force push sin autorización.
- Commits pequeños con Conventional Commits.

## Estructura

- `src/index.tsx`: panel React y notificaciones (`toaster.toast` de `@decky/api`).
- `src/i18n.ts`: textos del panel y de los toasts en 10 idiomas (en, es, pt, fr, de, it, ru, zh, ja, ko).
  El idioma sigue al de Steam; sin traducción, inglés. Todo texto nuevo va en todos los idiomas.
- `main.py`: API de Decky y bucle de monitoreo; emite el evento `battery_alert`.
- `backend/`: `battery.py`, `monitor.py` (umbrales/histéresis), `service.py`, `settings.py`, estimador.
- `tools/package.py`: genera el ZIP instalable en `out/` (usa `dist/index.js`: ejecutar antes `pnpm run build`).
- `tests/`: pruebas Python + `tests/notifications.test.mjs` (frontend compilado con Decky simulado).
- `docs/agent-context.md`: progreso, decisiones y pendientes.

## Eventos de notificación

`battery_alert(event, capacity, target, minutes, duration)` con `event` en:
`early_low_battery`, `low_battery`, `early_charging`, `charging`, `test`.
`minutes` es el tiempo hasta `target`, salvo en `low_battery`, donde es el tiempo hasta el 0 %.
`duration` son los segundos en pantalla del toast (ajuste `toast_duration`, 3–30, por defecto 8).
`test_notification(kind)` emite cualquiera de esos eventos con valores de ejemplo tras 5 s.

## Validación

Ejecutar en un shell interactivo (`bash -ic`) para que nvm cargue `node` y `pnpm`.

```bash
python3 -m unittest discover -s tests -v
python3 -m py_compile main.py backend/*.py
pnpm exec tsc --noEmit
pnpm run build
node --test tests/notifications.test.mjs
git diff --check
```

No afirmar que algo se validó en Steam Deck si solo se probó en WSL.

## Reglas de trabajo

- Revisar `git status --short` y la rama antes de cambiar nada; no hacer operaciones destructivas.
- Consultas focalizadas (`rg`, `sed`, `git diff`); excluir `node_modules`, `dist` y cachés.
- No cambiar parámetros de energía: el plugin solo notifica.
- Sin servicios externos, telemetría ni credenciales en la configuración.
- Al dar comandos al usuario: indicar que van en la terminal de Ubuntu (WSL), no en PowerShell.
