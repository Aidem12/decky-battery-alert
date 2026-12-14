import assert from "node:assert/strict";
import test from "node:test";

// Exercise Rollup's actual entry point. Keep the Quick Access panel unmounted.
const listeners = new Map();
const toasts = [];
const api = {
  _version: 2,
  callable: () => () => { throw new Error("Unexpected panel RPC"); },
  addEventListener(name, fn) { listeners.set(name, fn); return fn; },
  removeEventListener(name, fn) {
    assert.equal(listeners.get(name), fn);
    listeners.delete(name);
  },
  toaster: { toast: (data) => toasts.push(data) },
};
globalThis.window = { __DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit: {
  connect: () => api,
} };
globalThis.SP_REACT = {};
globalThis.SP_JSX = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
globalThis.DFL = { staticClasses: { Title: "Title" } };

const { default: load } = await import("../dist/index.js");

// El cuerpo es un nodo JSX: se extrae su texto sin la regla <style>.
const text = (node) => typeof node === "string" || typeof node === "number" ? String(node)
  : Array.isArray(node) ? node.map(text).join("")
  : node?.type === "style" ? "" : node?.props ? text(node.props.children) : "";

// Carga el plugin, emite los eventos y devuelve los toasts ya simplificados.
function deliver(events) {
  toasts.length = 0;
  const plugin = load();
  const receive = listeners.get("battery_alert");
  for (const args of events) receive(...args);
  plugin.onDismount();
  assert.equal(listeners.size, 0);
  return toasts.map((toast) => {
    assert.equal(toast.showToast, true);
    assert.equal(toast.className, "dba-toast");
    const swatch = toast.logo.props;
    // El cuadrado contiene un único ícono (componente de react-icons).
    const icon = swatch.Icon;
    assert.equal(typeof icon, "function");
    return { title: toast.title, body: text(toast.body), color: swatch.color, icon,
             duration: toast.duration, hasDuration: "duration" in toast };
  });
}

test("Decky delivers compact alerts while the panel is closed and detaches on unload", () => {
  const shown = deliver([
    ["early_low_battery", 30, 20, 15],
    ["early_low_battery", 30, 20, null],
    ["low_battery", 20, 20, 42],
    ["low_battery", 19, 20, null],
    ["early_charging", 70, 80, 12],
    ["early_charging", 70, 80, null],
    ["charging", 93, 90, null],
    ["test", null, null, null],
    ["unknown", null, null, null],
    ["toString", null, null, null],
  ]);
  assert.deepEqual(shown.map(({ title, body, color }) => ({ title, body, color })), [
    { title: "Batería al 30%", body: "Aprox. 15 min para llegar al 20%", color: "#F97316" },
    { title: "Batería al 30%", body: "Límite 20% · tiempo no disponible", color: "#F97316" },
    { title: "Batería baja: 20%", body: "Quedan aprox. 42 min de batería", color: "#EF4444" },
    { title: "Batería baja: 19%", body: "Límite de descarga alcanzado", color: "#EF4444" },
    { title: "Cargando: 70%", body: "Aprox. 12 min para llegar al 80%", color: "#22C55E" },
    { title: "Cargando: 70%", body: "Límite 80% · tiempo no disponible", color: "#22C55E" },
    { title: "Carga al 93%", body: "Límite de carga alcanzado", color: "#3B82F6" },
    { title: "Battery Alert", body: "Notificación de prueba", color: "#64748B" },
  ]);
  // Un ícono distinto por tipo de alerta; el mismo tipo repite ícono.
  const [earlyLow, , low, , earlyCharge, , charge, check] = shown.map((toast) => toast.icon);
  assert.equal(new Set([earlyLow, low, earlyCharge, charge, check]).size, 5);
  assert.equal(shown[1].icon, earlyLow);
  assert.equal(shown[3].icon, low);
  assert.equal(shown[5].icon, earlyCharge);
  assert.ok(shown.every((toast) => !toast.title.includes("Decky Battery Alert")));
  // En los límites alcanzados el porcentaje aparece solo en el título.
  for (const toast of [shown[2], shown[3], shown[6]]) assert.doesNotMatch(toast.body, /%/);
});

test("Toast duration follows the saved setting in seconds", () => {
  const shown = deliver([
    ["low_battery", 20, 20, 42, 12],
    ["test", null, null, null, 3],
    ["charging", 80, 80, null, 30],
    ["charging", 80, 80, null],
    ["charging", 80, 80, null, null],
  ]);
  assert.deepEqual(shown.map((toast) => toast.duration), [12000, 3000, 30000, undefined, undefined]);
  // Sin valor se omite el campo para que Decky aplique su duración por defecto.
  assert.deepEqual(shown.map((toast) => toast.hasDuration), [true, true, true, false, false]);
});

test("Toast lines fit the fixed-height toast with extreme values", () => {
  const shown = deliver([
    ["early_low_battery", 100, 100, 999],
    ["early_low_battery", 100, 100, null],
    ["low_battery", 100, 100, null],
    ["low_battery", 100, 100, 999],
    ["early_charging", 100, 100, 999],
    ["early_charging", 100, 100, null],
    ["charging", 100, 100, null],
    ["test", 100, 100, 999],
  ]);
  assert.equal(shown.length, 8);
  for (const { title, body } of shown) {
    assert.ok(title.length <= 28, `Título demasiado largo (${title.length}): ${title}`);
    assert.ok(body.length <= 34, `Cuerpo demasiado largo (${body.length}): ${body}`);
    assert.doesNotMatch(body, /Aproximadamente/);
  }
});
