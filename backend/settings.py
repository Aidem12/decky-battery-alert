
import json
import os
import tempfile
from pathlib import Path


DEFAULT_SETTINGS = {
    "enabled": True,
    "final_enabled": True,
    "early_enabled": True,
    "early_margin": 10,
    "charging_threshold": 80,
    "low_threshold": 20,
    "hysteresis": 3,
    "check_interval": 15,
    "toast_duration": 8,
}


class BatterySettings:
    def __init__(self, directory):
        self.directory = Path(directory)
        self.path = self.directory / "settings.json"

    def validate(self, settings):
        if not isinstance(settings, dict):
            raise ValueError("Settings must be an object")

        if set(settings) != set(DEFAULT_SETTINGS):
            raise ValueError("Invalid settings fields")

        for key in ("enabled", "final_enabled", "early_enabled"):
            if type(settings[key]) is not bool:
                raise ValueError(f"Invalid value: {key}")

        ranges = {
            "charging_threshold": (0, 100),
            "low_threshold": (0, 100),
            "hysteresis": (0, 100),
            "early_margin": (1, 100),
            "check_interval": (5, 300),
            "toast_duration": (3, 30),
        }

        for key, (minimum, maximum) in ranges.items():
            value = settings[key]

            if type(value) is not int:
                raise ValueError(f"Invalid type: {key}")

            if not minimum <= value <= maximum:
                raise ValueError(f"Invalid value: {key}")

        if settings["early_enabled"] and settings["early_margin"] > min(
            100 - settings["low_threshold"], settings["charging_threshold"]
        ):
            raise ValueError("Early warning falls outside the battery range")

        return settings.copy()

    def load(self):
        if not self.path.exists():
            return DEFAULT_SETTINGS.copy()

        try:
            with self.path.open("r", encoding="utf-8") as file:
                data = json.load(file)

            # Keep the original limits, even if an extreme limit leaves no
            # space for an early warning in the new schema.
            if isinstance(data, dict) and "early_margin" not in data:
                low = data.get("low_threshold")
                high = data.get("charging_threshold")
                if type(low) is int and type(high) is int:
                    room = min(100 - low, high)
                    data["early_margin"] = max(1, min(10, room))
                    data.setdefault("early_enabled", room > 0)
            if isinstance(data, dict):
                for key in ("early_enabled", "final_enabled", "toast_duration"):
                    data.setdefault(key, DEFAULT_SETTINGS[key])
            return self.validate(data)

        except (OSError, ValueError, TypeError):
            return DEFAULT_SETTINGS.copy()

    def save(self, settings):
        settings = self.validate(settings)

        self.directory.mkdir(
            parents=True,
            exist_ok=True,
        )

        temporary_path = None

        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8",
                dir=self.directory,
                prefix=".settings-",
                suffix=".tmp",
                delete=False,
            ) as file:
                temporary_path = Path(file.name)
                json.dump(settings, file, indent=2)
                file.write("\n")

            os.replace(temporary_path, self.path)

        finally:
            if temporary_path is not None:
                temporary_path.unlink(missing_ok=True)

        return settings.copy()
