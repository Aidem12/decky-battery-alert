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
const testCases: [AlertKind, string][] = [
  ["early_low_battery", "Aviso previo de descarga"],
  ["low_battery", "Límite de descarga alcanzado"],
  ["early_charging", "Aviso previo de carga"],
  ["charging", "Límite de carga alcanzado"],
];
const title = "Decky Battery Alert";
const unavailable = "Tiempo estimado no disponible";
const states: Record<string, string> = {
  Charging: "Cargando", Discharging: "Descargando", Full: "Carga completa",
  "Not charging": "Carga en pausa", Unknown: "Estado desconocido",
};

function estimate(target: number | null, minutes: number | null) {
  if (target === null || minutes == null) return unavailable;
  return `Aproximadamente ${minutes} min para alcanzar el ${target}%.`;
}

function Content() {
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
      .catch(() => { if (active) setError("No se pudieron leer los ajustes."); })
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
      setError("No se pudieron guardar los ajustes.");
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
      setError("No se pudo enviar la notificación de prueba.");
    } finally {
      setTesting(null);
    }
  };
  const testButton = (kind: AlertKind, label: string) => (
    <PanelSectionRow key={kind}><ButtonItem layout="below" disabled={testing !== null}
      onClick={() => handleTest(kind)}>
      {testing === kind ? "Prueba en 5 s · Cierra el panel" : label}
    </ButtonItem></PanelSectionRow>
  );

  if (loading || !settings) {
    return <PanelSection title="Ajustes de batería">
      <PanelSectionRow>{loading ? "Cargando…" : error}</PanelSectionRow>
      {!loading && <PanelSectionRow><ButtonItem layout="below" onClick={() => {
        setLoading(true);
        setAttempt(attempt + 1);
      }}>Reintentar</ButtonItem></PanelSectionRow>}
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

  return <>
    <PanelSection title="Batería">
      <PanelSectionRow>{battery?.capacity == null ? "Lectura de batería no disponible" :
        `${battery.capacity}% · ${states[battery.status ?? "Unknown"] ?? battery.status}`}</PanelSectionRow>
      <PanelSectionRow>{estimate(battery?.target ?? null, battery?.minutes ?? null)}</PanelSectionRow>
    </PanelSection>
    <PanelSection title="Notificaciones">
      {toggle("enabled", "Activar notificaciones")}
      {toggle("final_enabled", "Avisar al llegar al límite")}
      {toggle("early_enabled", "Avisar antes de llegar")}
      <PanelSectionRow><SliderField label="Duración en pantalla (s)" value={settings.toast_duration}
        min={3} max={30} step={1} showValue disabled={saving}
        onChange={(value) => updateSettings({ toast_duration: value })} /></PanelSectionRow>
    </PanelSection>
    <PanelSection title="Límites">
      {slider("low_threshold", "Límite de descarga (%)", 0)}
      {slider("charging_threshold", "Límite de carga (%)", 0)}
      {settings.early_enabled && slider("early_margin", "Margen de aviso (puntos)", 1)}
      {settings.early_enabled && <PanelSectionRow>{invalidMargin
        ? (maxMargin > 0 ? `Reduce el margen a ${maxMargin} puntos o menos.` :
          "Para estos límites, desactiva el aviso anticipado.")
        : `Aviso previo al ${settings.low_threshold + settings.early_margin}% al descargar y al ${settings.charging_threshold - settings.early_margin}% al cargar.`}
      </PanelSectionRow>}
    </PanelSection>
    <PanelSection title="Configuración">
      <PanelSectionRow>Histéresis de {settings.hysteresis} puntos · Lectura cada {settings.check_interval} s</PanelSectionRow>
      <PanelSectionRow><ButtonItem layout="below" disabled={saving || invalidMargin}
        onClick={handleSave}>{saving ? "Guardando…" : "Guardar ajustes"}</ButtonItem></PanelSectionRow>
      {saved && <PanelSectionRow>Ajustes guardados.</PanelSectionRow>}
      {testButton("test", "Test Notification")}
      <PanelSectionRow><ButtonItem layout="below" onClick={() => setShowCases(!showCases)}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          Probar cada aviso {showCases ? <FaChevronUp /> : <FaChevronDown />}
        </span>
      </ButtonItem></PanelSectionRow>
      {showCases && testCases.map(([kind, label]) => testButton(kind, label))}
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

function towardsTarget(target: number | null, minutes: number | null) {
  return minutes == null || target === null
    ? `Límite ${target}% · tiempo no disponible`
    : `Aprox. ${minutes} min para llegar al ${target}%`;
}

function alertText(kind: AlertKind, capacity: number | null, target: number | null,
                   minutes: number | null): AlertText {
  switch (kind) {
    case "early_low_battery":
      return { title: `Batería al ${capacity}%`, body: towardsTarget(target, minutes) };
    case "low_battery":
      // El porcentaje va solo en el título; `minutes` es el tiempo hasta el 0%.
      return { title: `Batería baja: ${capacity}%`, body: minutes == null
        ? "Límite de descarga alcanzado" : `Quedan aprox. ${minutes} min de batería` };
    case "early_charging":
      return { title: `Cargando: ${capacity}%`, body: towardsTarget(target, minutes) };
    case "charging":
      return { title: `Carga al ${capacity}%`, body: "Límite de carga alcanzado" };
    case "test":
      return { title: "Battery Alert", body: "Notificación de prueba" };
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
