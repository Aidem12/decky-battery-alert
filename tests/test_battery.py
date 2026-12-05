
import tempfile
import unittest
from pathlib import Path

from backend.battery import BatteryReader


class TestBatteryReader(unittest.TestCase):

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)

    def tearDown(self):
        self.temp.cleanup()

    def create_battery(self, name, capacity, status):
        device = self.root / name
        device.mkdir()
        (device / "type").write_text("Battery\n")
        (device / "capacity").write_text(f"{capacity}\n")
        (device / "status").write_text(f"{status}\n")

    def test_charging(self):
        self.create_battery("BAT1", 80, "Charging")

        result = BatteryReader(self.root).read()

        self.assertEqual(result["capacity"], 80)
        self.assertEqual(result["status"], "Charging")

    def test_discharging(self):
        self.create_battery("BAT1", 20, "Discharging")

        result = BatteryReader(self.root).read()

        self.assertEqual(result["capacity"], 20)
        self.assertEqual(result["status"], "Discharging")

    def test_full(self):
        self.create_battery("BAT1", 100, "Full")

        result = BatteryReader(self.root).read()

        self.assertEqual(result["status"], "Full")

    def test_no_battery(self):
        result = BatteryReader(self.root).read()

        self.assertIsNone(result)

    def test_sysfs_fields_and_peripheral_filter(self):
        self.create_battery("BAT0", 15, "Discharging")
        (self.root / "BAT0" / "scope").write_text("Device")
        self.create_battery("BAT1", 70, "Charging")
        for prop in ("energy_now", "energy_full", "power_now", "charge_now",
                     "charge_full", "current_now", "voltage_now"):
            (self.root / "BAT1" / prop).write_text("123")
        (self.root / "BAT1" / "current_now").write_text("unavailable")
        data = BatteryReader(self.root).read()
        self.assertEqual(data["device"], "BAT1")
        self.assertEqual(data["energy_now"], 123)
        self.assertEqual(data["power_now"], 123)
        self.assertNotIn("current_now", data)

    def test_invalid_capacity(self):
        self.create_battery("BAT1", 150, "Charging")

        result = BatteryReader(self.root).read()

        self.assertIsNone(result)


if __name__ == "__main__":
    unittest.main()
