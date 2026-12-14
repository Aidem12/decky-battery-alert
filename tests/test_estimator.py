import unittest
from unittest.mock import Mock

from backend.estimator import ThresholdEstimator
from backend.service import BatteryService


def reading(level=30, mode="Discharging", **meter):
    return {"capacity": level, "status": mode, **meter}


class TestThresholdEstimator(unittest.TestCase):
    def setUp(self):
        self.estimator = ThresholdEstimator()
        self.sample = reading(energy_full=40_000_000, energy_now=12_000_000,
                              power_now=16_000_000)

    def feed(self, sample, target=20, times=(0, 15, 30)):
        return [self.estimator.update(sample, target, timestamp) for timestamp in times]

    def test_meter_needs_three_samples_then_uses_selected_target(self):
        self.assertEqual(self.feed(self.sample), [None, None, 15])
        self.assertEqual(self.feed(self.sample, 25, (45,)), [8])

    def test_minutes_to_other_target_uses_same_rate(self):
        self.assertIsNone(self.estimator.minutes_to(0))
        self.feed(self.sample, times=(0, 15))
        self.assertIsNone(self.estimator.minutes_to(0))
        self.feed(self.sample, times=(30,))
        # 30% at 40%/h: 45 min to empty, none toward a level already passed.
        self.assertEqual(self.estimator.minutes_to(0), 45)
        self.assertIsNone(self.estimator.minutes_to(30))
        self.estimator.update(reading(mode="Full"), None, 45)
        self.assertIsNone(self.estimator.minutes_to(0))

    def test_fractional_energy_and_variable_power(self):
        self.sample["energy_now"] = 12_400_000
        self.assertEqual(self.feed(self.sample)[-1], 16)
        self.sample["power_now"] *= 2
        self.assertEqual(self.feed(self.sample, times=(45,)), [13])

    def test_charge_current_and_voltage_conversion(self):
        for fields in [dict(charge_now=2_800_000, charge_full=4_000_000),
                       dict(energy_full=40_000_000, voltage_now=10_000_000)]:
            self.estimator.reset()
            sample = reading(70, "Charging", current_now=2_000_000, **fields)
            self.assertEqual(self.feed(sample, 80)[-1], 12)

    def test_percentage_history_and_missing_meter(self):
        for mode, sign, target in [("Charging", 1, 82), ("Discharging", -1, 38)]:
            self.estimator.reset()
            result = [self.estimator.update(reading(60 + sign * i, mode), target, 60 * i)
                      for i in range(3)]
            self.assertEqual(result, [None, None, 20])

    def test_invalidations_and_new_direction_need_fresh_samples(self):
        for invalid in [None, reading(mode="Full"), reading(mode="Not charging"),
                        reading(92), reading(mode="Charging"), reading(-1)]:
            self.estimator.reset()
            self.feed(self.sample)
            self.assertIsNone(self.estimator.update(invalid, 20, 45))
            self.assertIsNone(self.estimator.update(self.sample, 20, 60))
        for timestamp in [900, 20]:
            self.estimator.reset()
            self.feed(self.sample)
            self.assertIsNone(self.estimator.update(self.sample, 20, timestamp))

    def test_zero_unrealistic_flow_and_target_already_reached(self):
        for power in [0, 1, 990_000_000]:
            self.estimator.reset()
            self.assertEqual(self.feed(dict(self.sample, power_now=power)), [None] * 3)
        self.assertEqual(self.feed(self.sample, 32), [None] * 3)

    def test_history_bounded(self):
        for i in range(200):
            self.estimator.update(self.sample, 20, i * 5)
        self.assertLessEqual(len(self.estimator.history), 64)

    def test_short_suspend_between_polls_drops_crossing_and_estimate(self):
        samples = [dict(self.sample, capacity=c) for c in [32, 32, 31, 29, 28]]
        reader = Mock()
        reader.read.side_effect = samples
        boot = iter([0, 15, 30, 48, 63])
        awake = iter([0, 15, 30, 45, 60])
        service = BatteryService(reader=reader, clock=boot.__next__, awake_clock=awake.__next__)
        results = [service.check() for _ in samples]
        self.assertEqual([r["event"] for r in results], [None] * 5)
        self.assertIsNotNone(results[2]["minutes"])
        self.assertIsNone(results[3]["minutes"])
        self.assertIsNone(results[4]["minutes"])
