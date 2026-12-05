import unittest

from backend.monitor import BatteryMonitor


class TestThresholds(unittest.TestCase):
    def events(self, monitor, mode, levels):
        return [event for n in levels
                if (event := monitor.update({"status": mode, "capacity": n}))]

    def test_custom_limits_and_margin_in_both_directions(self):
        monitor = BatteryMonitor(low_threshold=25, charging_threshold=91, early_margin=7)
        self.assertEqual(self.events(monitor, "Discharging", [40, 32, 31, 25]),
                         ["early_low_battery", "low_battery"])
        self.assertEqual(self.events(monitor, "Charging", [80, 85, 92]),
                         ["early_charging", "charging"])

    def test_jump_consumes_both_crossings_and_latches_independently(self):
        monitor = BatteryMonitor()
        self.assertEqual(self.events(monitor, "Charging", [65, 82, 69, 70, 80]),
                         ["charging", "charging"])
        self.assertEqual(self.events(monitor, "Charging", [67, 71]), ["early_charging"])

    def test_independent_switches(self):
        for early, final, expected in [(True, False, ["early_low_battery"]),
                                       (False, True, ["low_battery"]), (False, False, [])]:
            monitor = BatteryMonitor(early_enabled=early, final_enabled=final)
            self.assertEqual(self.events(monitor, "Discharging", [45, 15]), expected)

    def test_no_events_on_start_state_change_or_missing_sample(self):
        monitor = BatteryMonitor()
        self.assertEqual(self.events(monitor, "Charging", [85, 79, 80]), [])
        self.assertEqual(self.events(monitor, "Discharging", [15]), [])
        monitor.update(None)
        self.assertEqual(self.events(monitor, "Charging", [86, 79, 80]), [])

    def test_terminal_percentages(self):
        monitor = BatteryMonitor(charging_threshold=100, low_threshold=0)
        self.events(monitor, "Charging", [99])
        self.assertEqual(self.events(monitor, "Full", [100, 100]), ["charging"])
        self.assertEqual(self.events(monitor, "Discharging", [1, 0]), ["low_battery"])
