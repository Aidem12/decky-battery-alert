# Decky Battery Alert

Get a SteamOS notification when the battery crosses the discharge or charge level you choose. The plugin reads the battery and stores your preferences on the device. It only notifies: SteamOS charge control is handled separately.

## Installation and updates

1. Download `decky-battery-alert-vX.Y.Z.zip` from the [latest release](https://github.com/Aidem12/decky-battery-alert/releases/latest) and copy it to the Steam Deck's Downloads folder. You need [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) installed.
2. In Game Mode, press **…**, open Decky and go to its settings. Under **Developer**, choose **Install Plugin from ZIP File** and select the ZIP without extracting it. If the **Developer** section is missing, enable developer mode in Decky's settings.
3. Open **Decky Battery Alert** from the Decky panel. To update, install the new ZIP the same way. The plugin's internal folder keeps the name `decky-battery-alert`, so Decky finds your saved preferences.

`settings.json` lives in the settings directory provided by Decky, usually `~/homebrew/settings/decky-battery-alert/`. Older files keep their limits, on/off state, interval and hysteresis. Missing newer fields get their defaults: an early-warning margin of 10 points (or the largest that fits; with no room at all the early warning is turned off) and a notification time of 8 seconds.

## Settings and alerts

Use the main switch and the two independent toggles to choose which alerts you get. Set each limit in one-point steps from 0 to 100 and press **Save settings**. The panel shows the resulting early-warning levels and points out any margin that falls outside the battery range. Changes take effect when you save.

| Direction | Default limit | Early warning with a 10-point margin |
| --- | --- | --- |
| Discharging | 20% | When dropping to 30% |
| Charging | 80% | When rising to 70% |

For example, with limits of 25% and 90% and a margin of 7, the early warnings fire when dropping to 32% and when rising to 83%. The monitor reads the battery every 15 seconds by default. If one reading jumps past both levels, it sends the final alert when that alert is enabled. Each alert re-arms after the battery moves back by the hysteresis, 3 points by default. Startup, resume and new settings take a fresh baseline reading.

| Alert | Example |
| --- | --- |
| Early discharge warning | **Battery at 30%** · About 25 min to reach 20% |
| Discharge limit reached | **Battery low: 20%** · About 45 min of battery left |
| Early charge warning | **Charging: 70%** · About 20 min to reach 80% |
| Charge limit reached | **Charged to 80%** · Charge limit reached |

**Time on screen** sets how long each notification stays visible (3–30 seconds, 8 by default).

To try each alert, open **Test each alert** in the panel and pick one. It uses your saved limits and arrives after five seconds, so you have time to close the panel and return to the game. The minutes shown in these tests are fixed sample values.

### Time estimates

The panel and the early warnings show the approximate time until the limit in the current direction. The low-battery alert shows the approximate time until the battery is empty. The calculation prefers energy and power readings, also supports charge and current, and smooths the rate over several readings. Without a meter it needs at least three readings, one minute of observation and a two-point change. The estimate changes with the game's power draw or the charger's speed. **Estimated time unavailable** means there is not enough reliable data, the limit was already reached or the battery is idle. Samples are kept in memory only. [Linux power supply attributes and units](https://docs.kernel.org/power/power_supply_class.html)

### Languages

The panel and the notifications follow the Steam language: English, Spanish, Portuguese (Brazil), French, German, Italian, Russian, Simplified Chinese, Japanese and Korean. Any other language falls back to English.

## Checking on a Steam Deck LCD or OLED

The plugin uses the Linux battery interface on both models. Which meters are available, and how notifications are shown, depends on the device and on SteamOS. Automated validation runs on Ubuntu under WSL2 with simulated battery readings and Decky APIs. Behaviour on real hardware must be checked on the device.

1. Start a game, open the panel and, under **Test each alert**, choose an alert. Close the panel within five seconds. A single notification should appear over the game. Make sure SteamOS allows pop-up notifications.
2. For a short discharge test with the battery at 55%, save a limit of 52% and a margin of 2 points. Let the monitor take a first reading. With the panel closed, check the alerts at 54% and 52%. To test charging, plug in the charger and pick a limit a few points above the current level.
3. Suspend and resume the console near a limit, then open the panel again. Check that no alert is repeated and that the estimate recovers after new readings. Restart Decky and verify the saved limits.

## Development

Python 3.12, Node.js 22 and pnpm 9 on Ubuntu 24.04. From the repository root, run:

```sh
pnpm install --frozen-lockfile
python3 -m unittest discover -s tests -v
python3 -m py_compile main.py backend/*.py
pnpm exec tsc --noEmit
pnpm run build
node --test tests/notifications.test.mjs
git diff --check
python3 tools/package.py
```

The ZIP is written to `out/`. It contains the built frontend, `main.py`, the metadata, the license and the battery modules under `py_modules/backend/`, the directory Decky adds to the import path. [Plugin loading in Decky](https://github.com/SteamDeckHomebrew/decky-loader/blob/main/backend/decky_loader/plugin/sandboxed_plugin.py)

Translations live in `src/i18n.ts`. Any new text must be added in every language; `tests/notifications.test.mjs` checks that each notification fits on screen in all of them.

BSD 3-Clause License. The attribution notices in `LICENSE` are preserved.
