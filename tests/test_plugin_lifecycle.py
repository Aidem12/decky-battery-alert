
import asyncio
import importlib.util
import sys
import tempfile
import unittest

from pathlib import Path
from types import ModuleType
from unittest.mock import AsyncMock, Mock, patch


PROJECT_ROOT = Path(__file__).resolve().parents[1]


class TestPluginLifecycle(unittest.IsolatedAsyncioTestCase):

    async def asyncSetUp(self):
        # Simular Decky Loader dentro de WSL.
        fake_decky = ModuleType("decky")

        # Directorio temporal para las preferencias.
        self.settings_dir = tempfile.TemporaryDirectory()

        fake_decky.DECKY_PLUGIN_SETTINGS_DIR = (
            self.settings_dir.name
        )

        fake_decky.logger = Mock()
        fake_decky.emit = AsyncMock()

        # Cargar main.py utilizando el módulo Decky simulado.
        spec = importlib.util.spec_from_file_location(
            "battery_plugin_under_test",
            PROJECT_ROOT / "main.py",
        )

        with patch.dict(sys.modules, {"decky": fake_decky}):
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)

        self.module = module
        self.decky = fake_decky
        self.plugin = module.Plugin()

        # Simular el servicio de lectura de batería.
        self.service = Mock()

        self.service_patch = patch.object(
            module,
            "BatteryService",
            return_value=self.service,
        )

        self.service_patch.start()

    async def asyncTearDown(self):
        # Detener cualquier tarea activa.
        await self.plugin._unload()

        # Restaurar las dependencias simuladas.
        self.service_patch.stop()

        # Eliminar los archivos temporales.
        self.settings_dir.cleanup()

    async def test_monitor_starts_and_stops(self):
        """Verify that monitoring starts and stops correctly."""

        self.service.check.return_value = {
            "battery": {
                "capacity": 50,
                "status": "Discharging",
            },
            "event": None,
        }

        await self.plugin._main()

        # Acelerar el monitoreo solo durante la prueba.
        self.plugin.config["check_interval"] = 0.01

        await asyncio.sleep(0.05)

        self.assertGreaterEqual(
            self.service.check.call_count,
            2,
        )

        await self.plugin._unload()

        # Comprobar que no continúa ejecutándose.
        count = self.service.check.call_count

        await asyncio.sleep(0.03)

        self.assertEqual(
            self.service.check.call_count,
            count,
        )

        self.decky.emit.assert_not_awaited()

    async def test_battery_alert_event(self):
        """Verify that battery alerts reach Decky."""

        event_received = asyncio.Event()

        async def capture_event(*args):
            event_received.set()

        self.decky.emit.side_effect = capture_event

        readings = iter([
            {
                "battery": {
                    "capacity": 79,
                    "status": "Charging",
                },
                "event": None,
            },
            {
                "battery": {
                    "capacity": 80,
                    "status": "Charging",
                },
                "event": "charging",
            },
        ])

        def next_reading():
            return next(
                readings,
                {
                    "battery": {
                        "capacity": 80,
                        "status": "Charging",
                    },
                    "event": None,
                },
            )

        self.service.check.side_effect = next_reading

        await self.plugin._main()

        self.plugin.config["check_interval"] = 0.01

        # Esperar hasta recibir la notificación simulada.
        await asyncio.wait_for(
            event_received.wait(),
            timeout=1,
        )

        await self.plugin._unload()

        self.decky.emit.assert_awaited_once_with(
            "battery_alert",
            "charging",
            80,
            80,
            None,
            self.plugin.config["toast_duration"],
        )

    async def test_test_notification_uses_event_channel(self):
        self.plugin.config = {"toast_duration": 12}
        with patch.object(asyncio, "sleep", new_callable=AsyncMock) as delay:
            await self.plugin.test_notification()
        delay.assert_awaited_once_with(5)
        self.decky.emit.assert_awaited_once_with("battery_alert", "test", None, None, None, 12)

    async def test_example_alerts_use_saved_limits(self):
        self.plugin.config = {"low_threshold": 20, "charging_threshold": 80, "early_margin": 10,
                              "toast_duration": 8}
        expected = {
            "early_low_battery": (30, 20, 30),
            "low_battery": (20, 20, 45),
            "early_charging": (70, 80, 25),
            "charging": (80, 80, None),
        }
        for kind, values in expected.items():
            self.decky.emit.reset_mock()
            with patch.object(asyncio, "sleep", new_callable=AsyncMock) as delay:
                await self.plugin.test_notification(kind)
            delay.assert_awaited_once_with(5)
            self.decky.emit.assert_awaited_once_with("battery_alert", kind, *values, 8)

    async def test_example_alerts_stay_within_bounds(self):
        self.plugin.config = {"low_threshold": 95, "charging_threshold": 5, "early_margin": 10}
        self.assertEqual(self.plugin._example_alert("early_low_battery")[0], 100)
        self.assertEqual(self.plugin._example_alert("early_charging")[0], 0)

    async def test_unknown_test_alert_is_rejected(self):
        self.plugin.config = {"low_threshold": 20, "charging_threshold": 80, "early_margin": 10}
        with patch.object(asyncio, "sleep", new_callable=AsyncMock):
            with self.assertRaises(ValueError):
                await self.plugin.test_notification("battery_full")
        self.decky.emit.assert_not_awaited()

    async def test_low_battery_alert_sends_minutes_until_empty(self):
        event_received = asyncio.Event()

        async def capture_event(*args):
            event_received.set()

        self.decky.emit.side_effect = capture_event
        alert = {"battery": {"capacity": 20, "status": "Discharging"}, "event": "low_battery",
                 "target": 20, "minutes": None, "empty_minutes": 42}
        quiet = dict(alert, event=None)
        readings = iter([alert])
        self.service.check.side_effect = lambda: next(readings, quiet)

        await self.plugin._main()
        self.plugin.config["check_interval"] = 0.01
        await asyncio.wait_for(event_received.wait(), timeout=1)
        await self.plugin._unload()

        self.decky.emit.assert_awaited_once_with(
            "battery_alert", "low_battery", 20, self.plugin.config["low_threshold"], 42,
            self.plugin.config["toast_duration"],
        )

    async def test_restart_after_unload(self):
        self.service.check.return_value = {"battery": None, "event": None}
        await self.plugin._main()
        first = self.plugin.monitor_task
        await self.plugin._main()
        self.assertIs(first, self.plugin.monitor_task)
        await self.plugin._unload()
        self.assertTrue(first.cancelled())
        await self.plugin._main()
        await asyncio.sleep(0)
        self.assertFalse(self.plugin.monitor_task.done())

    async def test_recovers_from_read_error(self):
        """Verify recovery from a temporary battery read error."""

        readings = iter([
            OSError("Temporary read error"),
            {
                "battery": {
                    "capacity": 60,
                    "status": "Discharging",
                },
                "event": None,
            },
        ])

        def next_reading():
            result = next(
                readings,
                {
                    "battery": {
                        "capacity": 60,
                        "status": "Discharging",
                    },
                    "event": None,
                },
            )

            if isinstance(result, Exception):
                raise result

            return result

        self.service.check.side_effect = next_reading

        await self.plugin._main()

        self.plugin.config["check_interval"] = 0.01

        # Permitir varias comprobaciones.
        await asyncio.sleep(0.05)

        await self.plugin._unload()

        # El monitor debe continuar después del error.
        self.assertGreaterEqual(
            self.service.check.call_count,
            2,
        )

        # Verificar que el error fue registrado.
        self.decky.logger.exception.assert_called()


if __name__ == "__main__":
    unittest.main()
