import assert from "node:assert/strict";
import test from "node:test";

// Exercise Rollup's actual entry point. Keep the Quick Access panel unmounted.
test("Decky delivers alerts while the panel is closed and detaches on unload", async () => {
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
  const plugin = load();
  const receive = listeners.get("battery_alert");
  receive("early_low_battery", 30, 20, 15);
  receive("early_charging", 70, 80, null);
  receive("charging", 93, 90, null);
  receive("low_battery", 23, 25, null);
  receive("test", null, null, null);
  receive("unknown", null, null, null);
  assert.equal(toasts.length, 5);
  // El cuerpo es un nodo JSX: se extrae su texto y el color del indicador.
  const text = (node) => typeof node === "string" ? node
    : Array.isArray(node) ? node.map(text).join("")
    : node?.type === "style" ? "" : node?.props ? text(node.props.children) : "";
  for (const toast of toasts) toast.body = text(toast.body);
  assert.deepEqual(toasts.map((toast) => toast.logo.props.color),
    ["#F97316", "#22C55E", "#3B82F6", "#EF4444", "#64748B"]);
  assert.ok(toasts.every((toast) => toast.className === "dba-toast"));
  assert.match(toasts[0].body, /30%.*Aproximadamente 15 min.*20%/);
  assert.match(toasts[1].body, /70%.*80%.*Tiempo estimado no disponible/);
  assert.match(toasts[2].body, /93%.*carga.*90%/);
  assert.match(toasts[3].body, /23%.*descarga.*25%/);
  assert.match(toasts[4].body, /prueba/);
  assert.ok(toasts.every((toast) => toast.showToast && toast.title === plugin.name));
  plugin.onDismount();
  assert.equal(listeners.size, 0);
});
