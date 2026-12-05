class BatteryMonitor:
    def __init__(self, charging_threshold=80, low_threshold=20, hysteresis=3,
                 early_margin=10, early_enabled=True, final_enabled=True):
        for value in (charging_threshold, low_threshold, hysteresis):
            if type(value) is not int or not 0 <= value <= 100:
                raise ValueError("Invalid threshold or hysteresis")

        self.charging_threshold = charging_threshold
        self.low_threshold = low_threshold
        self.hysteresis = hysteresis
        self.rules = []
        for status, target, direction, name in (
            ("Charging", charging_threshold, 1, "charging"),
            ("Discharging", low_threshold, -1, "low_battery"),
        ):
            if final_enabled:
                self.rules.append((status, target, direction, name))
            if early_enabled:
                early = target - direction * early_margin
                if 0 <= early <= 100:
                    self.rules.append((status, early, direction, "early_" + name))
        self.previous = None
        self.armed = {}

    def update(self, battery):
        capacity = battery.get("capacity") if battery else None
        if type(capacity) is not int or not 0 <= capacity <= 100:
            self.previous = None
            return None

        status = battery.get("status")
        previous = self.previous
        self.previous = (status, capacity)
        # Some drivers report Full on the very sample that reaches 100%.
        # Count the measured rise that completed charging.
        if (status == "Full" and previous is not None
                and previous[0] == "Charging" and capacity > previous[1]):
            status = "Charging"
        event = None
        for mode, threshold, direction, name in self.rules:
            # Negative distance means we are still approaching the threshold.
            distance = direction * (capacity - threshold)
            if previous is None or previous[0] != status:
                if distance >= 0:
                    self.armed[name] = False
            if distance < 0 and (name not in self.armed or -distance >= self.hysteresis):
                self.armed[name] = True
            if (previous is not None and previous[0] == status == mode
                    and self.armed.get(name) and distance >= 0
                    and direction * (previous[1] - threshold) < 0):
                self.armed[name] = False
                # Consume both crossings on a jump. Final rules come first.
                if event is None:
                    event = name
        return event
