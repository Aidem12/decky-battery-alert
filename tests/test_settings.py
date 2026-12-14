
import json
import tempfile
import unittest
from pathlib import Path

from backend.settings import (
    BatterySettings,
    DEFAULT_SETTINGS,
)


class TestBatterySettings(unittest.TestCase):

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.settings = BatterySettings(self.temp.name)

    def tearDown(self):
        self.temp.cleanup()

    def test_default_settings(self):
        result = self.settings.load()

        self.assertEqual(result, DEFAULT_SETTINGS)

    def test_save_and_load(self):
        config = DEFAULT_SETTINGS.copy()
        config["charging_threshold"] = 85
        config["low_threshold"] = 15

        self.settings.save(config)

        self.assertEqual(
            self.settings.load(),
            config,
        )

    def test_invalid_threshold(self):
        config = DEFAULT_SETTINGS.copy()
        config.update(early_margin=15, charging_threshold=12)
        with self.assertRaises(ValueError):
            self.settings.save(config)
        config.update(early_enabled=False, low_threshold=99)
        self.assertEqual(self.settings.save(config), config)

    def test_legacy_settings_preserve_extreme_limits(self):
        for high, margin, early in [(90, 10, True), (7, 7, True), (0, 1, False)]:
            old = dict(enabled=False, low_threshold=25, charging_threshold=high,
                       hysteresis=4, check_interval=25)
            self.settings.path.write_text(json.dumps(old))
            migrated = self.settings.load()
            self.assertEqual(migrated, dict(old, final_enabled=True, early_enabled=early,
                                            early_margin=margin, toast_duration=8))

    def test_saved_settings_without_toast_duration_keep_their_values(self):
        previous = DEFAULT_SETTINGS.copy()
        del previous["toast_duration"]
        previous.update(low_threshold=15, charging_threshold=85, check_interval=30)
        self.settings.path.write_text(json.dumps(previous))
        self.assertEqual(self.settings.load(), dict(previous, toast_duration=8))

    def test_toast_duration_range(self):
        for seconds in (3, 30):
            config = dict(DEFAULT_SETTINGS, toast_duration=seconds)
            self.assertEqual(self.settings.save(config)["toast_duration"], seconds)
        for seconds in (2, 31, 8.5, "8"):
            with self.assertRaises(ValueError):
                self.settings.save(dict(DEFAULT_SETTINGS, toast_duration=seconds))

    def test_out_of_range_threshold(self):
        config = DEFAULT_SETTINGS.copy()
        config["charging_threshold"] = 150

        with self.assertRaises(ValueError):
            self.settings.save(config)

    def test_corrupted_file(self):
        path = Path(self.temp.name) / "settings.json"
        path.write_text("{invalid json")

        self.assertEqual(
            self.settings.load(),
            DEFAULT_SETTINGS,
        )


if __name__ == "__main__":
    unittest.main()
