
import unittest

from backend.monitor import BatteryMonitor
from backend.service import BatteryService


class FakeBatteryReader:
    def __init__(self, readings):
        self.readings = iter(readings)

    def read(self):
        return next(self.readings)


class TestBatteryService(unittest.TestCase):

    def test_charging_notification(self):
        reader = FakeBatteryReader([
            {"capacity": 79, "status": "Charging"},
            {"capacity": 80, "status": "Charging"},
            {"capacity": 81, "status": "Charging"},
        ])

        service = BatteryService(
            reader=reader,
            monitor=BatteryMonitor(
                charging_threshold=80,
                low_threshold=20,
            ),
        )

        self.assertIsNone(service.check()["event"])

        result = service.check()

        self.assertEqual(result["event"], "charging")
        self.assertEqual(result["battery"]["capacity"], 80)

        self.assertIsNone(service.check()["event"])

    def test_low_battery_notification(self):
        reader = FakeBatteryReader([
            {"capacity": 21, "status": "Discharging"},
            {"capacity": 20, "status": "Discharging"},
        ])

        service = BatteryService(reader=reader)

        self.assertIsNone(service.check()["event"])
        self.assertEqual(
            service.check()["event"],
            "low_battery",
        )

    def test_low_battery_reports_minutes_until_empty(self):
        # 40 %/h from the energy meter: 20 % lasts about 30 min.
        reader = FakeBatteryReader([
            {"capacity": level, "status": "Discharging", "energy_full": 40_000_000,
             "energy_now": level * 400_000, "power_now": 16_000_000}
            for level in (22, 21, 20)
        ])
        clock = iter([0, 15, 30])
        awake = iter([0, 15, 30])
        service = BatteryService(reader=reader, clock=clock.__next__, awake_clock=awake.__next__)
        results = [service.check() for _ in range(3)]
        self.assertEqual([r["event"] for r in results], [None, None, "low_battery"])
        self.assertIsNone(results[2]["minutes"])
        self.assertEqual(results[2]["empty_minutes"], 30)
        self.assertIsNone(results[0]["empty_minutes"])

    def test_no_minutes_until_empty_while_charging(self):
        reader = FakeBatteryReader([{"capacity": 50, "status": "Charging"}])
        self.assertIsNone(BatteryService(reader=reader).check()["empty_minutes"])


if __name__ == "__main__":
    unittest.main()
