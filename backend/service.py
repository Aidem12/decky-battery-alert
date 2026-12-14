import time

from backend.battery import BatteryReader
from backend.estimator import ThresholdEstimator
from backend.monitor import BatteryMonitor


def boot_time():
    return time.clock_gettime(time.CLOCK_BOOTTIME)


class BatteryService:
    def __init__(self, reader=None, monitor=None, check_interval=15,
                 clock=boot_time, awake_clock=time.monotonic):
        self.reader = reader if reader is not None else BatteryReader()
        self.monitor = monitor if monitor is not None else BatteryMonitor()
        self.max_gap = max(30, check_interval * 2)
        self.estimator = ThresholdEstimator(self.max_gap)
        self.clock = clock
        self.awake_clock = awake_clock
        self.last_time = None
        self.sleep_offset = None
        self.device = None

    def check(self):
        now = self.clock()
        # CLOCK_BOOTTIME includes suspend, CLOCK_MONOTONIC excludes it.
        offset = now - self.awake_clock()
        try:
            battery = self.reader.read()
        except OSError:
            battery = None
        device = battery.get("device") if battery else None
        if self.last_time is not None and (
            not 0 < now - self.last_time <= self.max_gap
            or abs(offset - self.sleep_offset) > 0.5 or device != self.device
        ):
            self.monitor.update(None)
            self.estimator.reset()
        self.last_time, self.sleep_offset, self.device = now, offset, device
        status = battery.get("status") if battery else None
        target = None
        if status == "Charging":
            target = self.monitor.charging_threshold
        elif status == "Discharging":
            target = self.monitor.low_threshold
        minutes = self.estimator.update(battery, target, now)
        # The low-battery alert reports the time left until the battery is empty.
        empty_minutes = self.estimator.minutes_to(0) if status == "Discharging" else None
        return {"battery": battery, "event": self.monitor.update(battery),
                "target": target, "minutes": minutes, "empty_minutes": empty_minutes}
