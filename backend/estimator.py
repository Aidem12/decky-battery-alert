"""Approximate time to a configured target from Linux power_supply samples."""
from collections import deque
from math import isfinite


class ThresholdEstimator:
    def __init__(self, max_gap=60):
        self.max_gap = max_gap
        self.history = deque(maxlen=64)
        self.reset()

    def reset(self):
        self.history.clear()
        self.mode = None
        self.rate = None
        self.source = None
        self.rate_count = 0
        self.direction = self.capacity = self.level = None

    @staticmethod
    def _meter(battery):
        """Return percent/hour and a fractional capacity, using paired units."""
        current = abs(battery.get("current_now", 0))
        voltage = battery.get("voltage_now", 0)
        power = abs(battery.get("power_now", 0))
        if not power and voltage > 0:
            power = current * voltage / 1_000_000  # µA × µV to µW
        for unit, flow in (("energy", power), ("charge", current)):
            full = battery.get(unit + "_full", 0)
            if full <= 0 or flow <= 0:
                continue
            rate = 100 * flow / full
            if not 0 < rate <= 400:
                continue
            capacity = battery["capacity"]
            now = battery.get(unit + "_now")
            if now is not None and 0 <= now <= full:
                measured = 100 * now / full
                if abs(measured - capacity) <= 2:
                    capacity = measured
            return rate, capacity
        return None, battery["capacity"]

    def update(self, battery, target, timestamp):
        status = battery.get("status") if battery else None
        capacity = battery.get("capacity") if battery else None
        if (status not in ("Charging", "Discharging") or type(capacity) is not int
                or not 0 <= capacity <= 100 or not isfinite(timestamp)):
            self.reset()
            return None

        direction = 1 if status == "Charging" else -1
        mode = (status, battery.get("device"))
        if self.history:
            last_time, last_capacity = self.history[-1]
            elapsed = timestamp - last_time
            delta = direction * (capacity - last_capacity)
            if (mode != self.mode or not 0 < elapsed <= self.max_gap or
                    delta < -1 or abs(delta) > 2 + elapsed * 400 / 3600):
                self.reset()
        self.mode = mode
        self.history.append((timestamp, capacity))
        while len(self.history) > 1 and timestamp - self.history[0][0] > 900:
            self.history.popleft()

        rate, level = self._meter(battery)
        source = "meter"
        if rate is None:
            source = "history"
            oldest_time, oldest_level = self.history[0]
            elapsed = timestamp - oldest_time
            change = direction * (capacity - oldest_level)
            if len(self.history) >= 3 and elapsed >= 60 and change >= 2:
                rate = change * 3600 / elapsed

        if rate is None or not 0 < rate <= 400:
            self.rate = None
            self.rate_count = 0
            self.source = None
            return None
        if self.source != source:
            self.rate = rate
            self.rate_count = 0
        else:
            self.rate += 0.25 * (rate - self.rate)
        self.source = source
        self.rate_count += 1
        self.direction, self.capacity, self.level = direction, capacity, level
        return self.minutes_to(target)

    def minutes_to(self, target):
        """Minutes from the last accepted sample to target in the current direction."""
        if self.rate is None or self.capacity is None:
            return None
        if self.source == "meter" and self.rate_count < 3:
            return None
        direction = self.direction
        if direction * (target - self.capacity) <= 0:
            return None
        minutes = direction * (target - self.level) * 60 / self.rate
        if not 0 < minutes <= 24 * 60:
            return None
        return max(1, round(minutes))
