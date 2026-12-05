from pathlib import Path


class BatteryReader:
    def __init__(self, power_supply="/sys/class/power_supply"):
        self.power_supply = Path(power_supply)

    def find_battery(self):
        if not self.power_supply.is_dir():
            return None

        # Prefer the internal ACPI battery over connected peripherals.
        for device in sorted(self.power_supply.iterdir(), key=lambda p: (not p.name.startswith("BAT"), p.name)):
            try:
                scope = device / "scope"
                if scope.exists() and scope.read_text().strip() == "Device":
                    continue
                if (device / "type").read_text().strip() == "Battery":
                    return device
            except (OSError, UnicodeError):
                continue

        return None

    def read(self):
        battery = self.find_battery()

        if battery is None:
            return None

        try:
            capacity = int((battery / "capacity").read_text().strip())
            status = (battery / "status").read_text().strip()

            if not 0 <= capacity <= 100:
                return None

            reading = {
                "device": battery.name,
                "capacity": capacity,
                "status": status,
            }
            for name in ("energy_now", "energy_full", "power_now", "charge_now",
                         "charge_full", "current_now", "voltage_now"):
                try:
                    reading[name] = int((battery / name).read_text().strip())
                except (OSError, ValueError, UnicodeError):
                    continue
            return reading
        except (OSError, ValueError, UnicodeError):
            return None


if __name__ == "__main__":
    reader = BatteryReader()
    result = reader.read()

    if result is None:
        print("No se pudo detectar una batería.")
    else:
        print(result)

