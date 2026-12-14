# Decky Battery Alert status

Version 0.2.1 (released; 0.2.0 was the first release). Work happens on `feature/settings-ui` and reaches `main` through pull requests.

- The backend tells crossings apart by direction and re-arms each alert through hysteresis. A settings change starts a new baseline. The boot-time clock together with the monotonic clock detects suspend between readings.
- The standalone estimator uses energy/power, charge/current and, as a fallback, a window of percentage readings. With insufficient telemetry it returns `None`. `minutes_to(0)` gives the time until empty for the low-battery alert.
- The frontend listens for events for the plugin's whole lifetime. Toasts are compact (title ≤ 28, body ≤ 34 visible width) with a colour and an icon per alert type, and stay on screen for the `toast_duration` setting.
- The panel offers a collapsible **Test each alert** menu. Each test uses the saved limits and arrives after five seconds so the panel can be closed.
- Panel and toast text is translated into 10 languages in `src/i18n.ts` and follows the Steam language, with English as the fallback.
- The ZIP installs the backend under `py_modules`.
- Checked on a Steam Deck by the user: toast layout, colours and icons, and the low-battery alert.
- Still to check on hardware: the per-alert tests, time on screen (especially long values), the language detection and long translated texts, LCD/OLED differences, navigation with the physical controls and recovery after a real suspend.
