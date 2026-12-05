# Estado de Decky Battery Alert

Rama local `feature/settings-ui`, basada en `75d2d59`. La versión 0.2.0 continúa el panel existente e incluye límites en pasos de un punto, margen anticipado configurable, dos tipos de alerta independientes y estimaciones hasta el límite activo.

- El backend diferencia los cruces por dirección y rearma cada aviso por histéresis. Un cambio de configuración crea una nueva referencia. El reloj de arranque junto con el monotónico permite detectar suspensión entre lecturas.
- El estimador aislado usa energía/potencia, carga/corriente y, como alternativa, una ventana de porcentajes. Con telemetría insuficiente devuelve `None`.
- La interfaz escucha los eventos durante la vida del plugin. El botón de prueba da cinco segundos para cerrar el panel. El ZIP instala el backend en `py_modules`.
- El README contiene los comandos para reproducir las pruebas Python, TypeScript, Rollup y el ensayo del frontend compilado con Decky simulado.
- Pendiente de hardware: instalación y actualización en Steam Deck LCD/OLED, visibilidad sobre un juego, navegación con los controles físicos y recuperación tras suspensión real. Los cambios están preparados en la rama local.
