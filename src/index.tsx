import {
  ButtonItem, PanelSection, PanelSectionRow, SliderField, ToggleField, staticClasses,
} from "@decky/ui";
import {
  addEventListener, removeEventListener, callable, definePlugin, toaster,
} from "@decky/api";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  FaBatteryHalf, FaBolt, FaCheck, FaChevronDown, FaChevronUp, FaExclamation, FaExclamationTriangle,
} from "react-icons/fa";
import { loadSteamLanguage, strings } from "./i18n";

type BatterySettings = {
  enabled: boolean;
  final_enabled: boolean;
  early_enabled: boolean;
  early_margin: number;
  charging_threshold: number;
  low_threshold: number;
  hysteresis: number;
  check_interval: number;
  toast_duration: number;
};
type BatteryStatus = {
  capacity: number | null;
  status: string | null;
  target: number | null;
  minutes: number | null;
};

const getSettings = callable<[], BatterySettings>("get_settings");
const saveSettings = callable<[settings: BatterySettings], BatterySettings>("save_settings");
const getBattery = callable<[], BatteryStatus | null>("get_battery_status");
const testNotification = callable<[kind: AlertKind], void>("test_notification");
// Ejemplos de cada aviso, con los límites guardados, en el menú plegable.
const testCases = ["early_low_battery", "low_battery", "early_charging", "charging"] as const;
const title = "Decky Battery Alert";

function Content() {
  // Se lee en cada render: el panel se refresca cada 5 s y sigue al idioma de Steam.
  const t = strings();
  const [settings, setSettings] = useState<BatterySettings | null>(null);
  const [battery, setBattery] = useState<BatteryStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<AlertKind | null>(null);
  const [showCases, setShowCases] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getSettings()
      .then((data) => { if (active) { setSettings(data); setError(null); } })
      .catch(() => { if (active) setError(strings().readError); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const data = await getBattery();
        if (active) setBattery(data);
      } catch {
        if (active) setBattery(null);
      } finally {
        if (active) timer = setTimeout(refresh, 5000);
      }
    }
    void refresh();
    return () => { active = false; clearTimeout(timer); };
  }, []);

  const updateSettings = (changes: Partial<BatterySettings>) => {
    setSettings((current) => current ? { ...current, ...changes } : current);
    setSaved(false);
    setError(null);
  };

  const handleSave = async () => {
    if (!settings || saving) return;
    setSaving(true);
    setError(null);
    try {
      const result = await saveSettings(settings);
      setSettings(result);
      setSaved(true);
    } catch {
      setError(t.saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (kind: AlertKind) => {
    setTesting(kind);
    setError(null);
    try {
      await testNotification(kind);
    } catch {
      setError(t.testError);
    } finally {
      setTesting(null);
    }
  };
  const testButton = (kind: AlertKind, label: string) => (
    <PanelSectionRow key={kind}><ButtonItem layout="below" disabled={testing !== null}
      onClick={() => handleTest(kind)}>
      {testing === kind ? t.testPending : label}
    </ButtonItem></PanelSectionRow>
  );

  if (loading || !settings) {
    return <PanelSection title={t.settingsTitle}>
      <PanelSectionRow>{loading ? t.loading : error}</PanelSectionRow>
      {!loading && <PanelSectionRow><ButtonItem layout="below" onClick={() => {
        setLoading(true);
        setAttempt(attempt + 1);
      }}>{t.retry}</ButtonItem></PanelSectionRow>}
    </PanelSection>;
  }

  const maxMargin = Math.min(100 - settings.low_threshold, settings.charging_threshold);
  const invalidMargin = settings.early_enabled && settings.early_margin > maxMargin;
  const toggle = (key: "enabled" | "early_enabled" | "final_enabled", label: string) => (
    <PanelSectionRow><ToggleField label={label} checked={settings[key]} disabled={saving}
      onChange={(value) => updateSettings({ [key]: value })} /></PanelSectionRow>
  );
  const slider = (key: "low_threshold" | "charging_threshold" | "early_margin",
                  label: string, min: number) => (
    <PanelSectionRow><SliderField label={label} value={settings[key]} min={min}
      max={100} step={1} showValue disabled={saving}
      onChange={(value) => updateSettings({ [key]: value })} /></PanelSectionRow>
  );

  const status = battery?.status ?? "Unknown";
  const statusText = Object.prototype.hasOwnProperty.call(t.states, status)
    ? t.states[status as keyof typeof t.states] : status;
  const target = battery?.target ?? null;
  const minutes = battery?.minutes ?? null;

  return <>
    <PanelSection title={t.batteryTitle}>
      <PanelSectionRow>{battery?.capacity == null ? t.batteryUnavailable :
        `${battery.capacity}% · ${statusText}`}</PanelSectionRow>
      <PanelSectionRow>{target === null || minutes === null
        ? t.estimateUnavailable : t.estimate(minutes, target)}</PanelSectionRow>
    </PanelSection>
    <PanelSection title={t.notificationsTitle}>
      {toggle("enabled", t.enable)}
      {toggle("final_enabled", t.finalToggle)}
      {toggle("early_enabled", t.earlyToggle)}
      <PanelSectionRow><SliderField label={t.duration} value={settings.toast_duration}
        min={3} max={30} step={1} showValue disabled={saving}
        onChange={(value) => updateSettings({ toast_duration: value })} /></PanelSectionRow>
    </PanelSection>
    <PanelSection title={t.limitsTitle}>
      {slider("low_threshold", t.lowLimit, 0)}
      {slider("charging_threshold", t.chargeLimit, 0)}
      {settings.early_enabled && slider("early_margin", t.margin, 1)}
      {settings.early_enabled && <PanelSectionRow>{invalidMargin
        ? (maxMargin > 0 ? t.reduceMargin(maxMargin) : t.disableEarly)
        : t.earlyAt(settings.low_threshold + settings.early_margin,
                    settings.charging_threshold - settings.early_margin)}
      </PanelSectionRow>}
    </PanelSection>
    <PanelSection title={t.configTitle}>
      <PanelSectionRow>{t.configSummary(settings.hysteresis, settings.check_interval)}</PanelSectionRow>
      <PanelSectionRow><ButtonItem layout="below" disabled={saving || invalidMargin}
        onClick={handleSave}>{saving ? t.saving : t.save}</ButtonItem></PanelSectionRow>
      {saved && <PanelSectionRow>{t.saved}</PanelSectionRow>}
      {testButton("test", t.testGeneral)}
      <PanelSectionRow><ButtonItem layout="below" onClick={() => setShowCases(!showCases)}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {t.testEach} {showCases ? <FaChevronUp /> : <FaChevronDown />}
        </span>
      </ButtonItem></PanelSectionRow>
      {showCases && testCases.map((kind) => testButton(kind, t.cases[kind]))}
      {error && <PanelSectionRow>{error}</PanelSectionRow>}
    </PanelSection>
  </>;
}

// Colores del indicador por tipo de alerta. La prueba usa un gris neutro.
type AlertKind = "early_low_battery" | "low_battery" | "early_charging" | "charging" | "test";
const alertColors: Record<AlertKind, string> = {
  early_low_battery: "#F97316", // Descarga: aviso preventivo
  low_battery: "#EF4444",       // Descarga: límite inferior alcanzado
  early_charging: "#22C55E",    // Carga: aviso preventivo
  charging: "#3B82F6",          // Carga: límite superior alcanzado
  test: "#64748B",
};

// Steam limita el cuerpo del toast a una línea con puntos suspensivos. La regla
// va dentro del propio toast porque se dibuja en otra ventana que el panel, y
// solo afecta a los toasts de este plugin (clase raíz `dba-toast`).
const toastClass = "dba-toast";
const toastCss = `
.${toastClass}, .${toastClass} > div { height: auto !important; max-height: none !important; }
.${toastClass} div:not(.dba-swatch-slot) {
  white-space: normal !important; text-overflow: clip !important;
  overflow: visible !important; -webkit-line-clamp: unset !important;
}`;

// Ícono blanco dentro del cuadrado de color, uno por tipo de alerta.
const alertIcons: Record<AlertKind, IconType> = {
  early_low_battery: FaExclamation,
  low_battery: FaExclamationTriangle,
  early_charging: FaBolt,
  charging: FaCheck,
  test: FaBatteryHalf,
};

function AlertSwatch({ color, Icon }: { color: string; Icon: IconType }) {
  return <div className="dba-swatch-slot" style={{
    width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
  }}>
    <div className="dba-swatch-slot" style={{
      width: 34, height: 34, borderRadius: 6, background: color,
      boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.18)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <Icon size={20} color="#FFFFFF" aria-hidden />
    </div>
  </div>;
}

// El toast de Steam tiene altura fija: título (≤ 28 caracteres) con el dato
// principal y una sola línea de cuerpo (≤ 34) con el detalle.
type AlertText = { title: string; body: string };

function alertText(kind: AlertKind, capacity: number | null, target: number | null,
                   minutes: number | null): AlertText {
  const t = strings().toast;
  const towards = minutes == null || target === null
    ? t.towardsUnknown(target) : t.towards(minutes, target);
  switch (kind) {
    case "early_low_battery":
      return { title: t.earlyLowTitle(capacity), body: towards };
    case "low_battery":
      // El porcentaje va solo en el título; `minutes` es el tiempo hasta el 0%.
      return { title: t.lowTitle(capacity), body: minutes == null ? t.lowReached : t.lowLeft(minutes) };
    case "early_charging":
      return { title: t.earlyChargeTitle(capacity), body: towards };
    case "charging":
      return { title: t.chargeTitle(capacity), body: t.chargeReached };
    case "test":
      return { title: "Battery Alert", body: t.testBody };
  }
}

const isAlertKind = (event: string): event is AlertKind =>
  Object.prototype.hasOwnProperty.call(alertColors, event);

// `seconds` llega del backend (ajuste `toast_duration`); sin él, Decky usa su valor.
function showAlert(kind: AlertKind, { title, body }: AlertText, seconds: number | null) {
  toaster.toast({
    title,
    ...(typeof seconds === "number" && seconds > 0 ? { duration: seconds * 1000 } : {}),
    body: <span style={{ display: "block", whiteSpace: "normal", overflowWrap: "anywhere", lineHeight: 1.3 }}>
      <style>{toastCss}</style>
      {body}
    </span>,
    logo: <AlertSwatch color={alertColors[kind]} Icon={alertIcons[kind]} />,
    className: toastClass,
    showToast: true,
  });
}

export default definePlugin(() => {
  void loadSteamLanguage();
  const listener = addEventListener<
    [string, number | null, number | null, number | null, number | null]
  >("battery_alert", (event, capacity, target, minutes, seconds) => {
      if (!isAlertKind(event)) return;
      showAlert(event, alertText(event, capacity, target, minutes), seconds ?? null);
    },
  );
  return {
    name: title,
    titleView: <div className={staticClasses.Title}>{title}</div>,
    content: <Content />,
    icon: <FaBatteryHalf />,
    onDismount() { removeEventListener("battery_alert", listener); },
  };
});
