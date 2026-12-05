
import asyncio
import contextlib

import decky

from backend.monitor import BatteryMonitor
from backend.service import BatteryService, boot_time
from backend.settings import BatterySettings


class Plugin:

    def _create_service(self):
        monitor = BatteryMonitor(
            charging_threshold=self.config["charging_threshold"],
            low_threshold=self.config["low_threshold"],
            hysteresis=self.config["hysteresis"],
            early_margin=self.config["early_margin"],
            early_enabled=self.config["early_enabled"],
            final_enabled=self.config["final_enabled"],
        )
        return BatteryService(monitor=monitor, check_interval=self.config["check_interval"])

    def _sample(self):
        result = self.service.check()
        battery = result["battery"] or {}
        self.snapshot = {
            "capacity": battery.get("capacity"),
            "status": battery.get("status"),
            "target": result.get("target"),
            "minutes": result.get("minutes"),
        }
        self.sampled_at = boot_time()
        return result

    async def get_battery_status(self):
        # With notifications off, read only while the panel requests data.
        if not self.config["enabled"] and (
            self.sampled_at is None or boot_time() - self.sampled_at >= self.config["check_interval"]
        ):
            self._sample()
        return self.snapshot

    async def test_notification(self):
        # Give the user time to close Quick Access and return to the game.
        await asyncio.sleep(5)
        await decky.emit("battery_alert", "test", None, None, None)

    async def get_settings(self):
        return self.config.copy()

    async def save_settings(self, settings: dict):
        saved = self.settings.save(settings)

        if saved == self.config:
            return saved.copy()
        self.config = saved
        self.service = self._create_service()
        self.snapshot = None
        self.sampled_at = None

        # Despertar el monitor para aplicar cambios.
        self.settings_changed.set()

        decky.logger.info("Battery settings updated")
        return saved.copy()

    async def _battery_loop(self):
        decky.logger.info("Battery monitoring started")

        while True:
            try:
                if self.config["enabled"]:
                    result = self._sample()
                    battery = result["battery"]
                    event = result["event"]

                    if event is not None and battery is not None:
                        capacity = battery["capacity"]

                        decky.logger.info(
                            f"Battery alert: {event} at {capacity}%"
                        )

                        await decky.emit(
                            "battery_alert",
                            event,
                            capacity,
                            (self.config["charging_threshold"] if event.endswith("charging")
                             else self.config["low_threshold"]),
                            result.get("minutes"),
                        )

            except asyncio.CancelledError:
                raise

            except Exception:
                decky.logger.exception(
                    "Error while monitoring battery"
                )

            # Esperar al intervalo o a un cambio de ajustes.
            try:
                await asyncio.wait_for(
                    self.settings_changed.wait(),
                    timeout=self.config["check_interval"],
                )
            except asyncio.TimeoutError:
                pass
            finally:
                self.settings_changed.clear()

    async def _main(self):
        task = getattr(self, "monitor_task", None)
        if task is not None and not task.done():
            return
        self.settings = BatterySettings(
            decky.DECKY_PLUGIN_SETTINGS_DIR
        )

        self.config = self.settings.load()
        self.service = self._create_service()
        self.snapshot = None
        self.sampled_at = None
        self.settings_changed = asyncio.Event()

        self.monitor_task = asyncio.create_task(
            self._battery_loop()
        )

        decky.logger.info("Decky Battery Alert loaded")

    async def _unload(self):
        task = getattr(self, "monitor_task", None)

        if task is not None:
            task.cancel()

            with contextlib.suppress(asyncio.CancelledError):
                await task

            self.monitor_task = None

        decky.logger.info("Decky Battery Alert unloaded")

    async def _uninstall(self):
        decky.logger.info("Decky Battery Alert uninstalled")
