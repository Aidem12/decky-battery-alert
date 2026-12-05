# Decky Battery Alert

Recibe una notificación de SteamOS cuando la batería cruza el porcentaje de descarga o de carga que elijas. El plugin lee la batería y guarda tus preferencias en el dispositivo. El control de carga de SteamOS se gestiona por separado.

## Instalación y actualización

1. Con [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) instalado, copia el ZIP del plugin a Descargas de la Steam Deck.
2. En el modo juego, pulsa **…**, abre Decky y entra en sus ajustes. En **Developer**, elige **Install Plugin from ZIP File** y selecciona el ZIP sin descomprimir. Si falta la sección **Developer**, activa el modo desarrollador en los ajustes de Decky.
3. Abre **Decky Battery Alert** desde el panel de Decky. Para actualizar, instala el nuevo ZIP de la misma manera. La carpeta interna del plugin conserva el nombre `decky-battery-alert` para que Decky encuentre tus preferencias.

El archivo `settings.json` está en el directorio de ajustes que proporciona Decky, normalmente `~/homebrew/settings/decky-battery-alert/`. Al leer un archivo antiguo se conservan los límites, la activación, el intervalo y la histéresis. El nuevo margen empieza en 10 puntos o en el mayor valor que quepa. Si no cabe ni un punto se desactiva el aviso previo.

## Ajustes y avisos

Usa el control general y los dos interruptores independientes para elegir los avisos. Ajusta cada límite en pasos de un punto de 0 a 100 y pulsa **Guardar ajustes**. El panel muestra la combinación de avisos previos resultante y señala cualquier margen que salga del rango de la batería. Los cambios entran en vigor al guardar.

| Dirección | Límite inicial | Aviso previo con 10 puntos |
| --- | --- | --- |
| Descarga | 20% | Al bajar al 30% |
| Carga | 80% | Al subir al 70% |

Por ejemplo, con límites de 25% y 90% y un margen de 7, los avisos previos se producen al bajar al 32% y al subir al 83%. El monitor lee cada 15 segundos por defecto. Si una lectura salta dos límites, envía el aviso final cuando está activado. Cada aviso se rearma después de retroceder su histéresis, inicialmente de 3 puntos. El arranque, la reanudación y los nuevos ajustes establecen una lectura de referencia.

### Tiempo hasta el límite

El panel y los avisos previos muestran el tiempo aproximado hasta el límite de la dirección actual. El cálculo prioriza energía y potencia, admite carga y corriente, y suaviza la velocidad con varias lecturas. Si falta el medidor, necesita al menos tres lecturas, un minuto de observación y dos puntos de variación. La estimación cambia con el consumo del juego o la velocidad del cargador. **Tiempo estimado no disponible** indica que faltan datos fiables, el límite ya se alcanzó o la batería está en reposo. Las muestras se mantienen en memoria. [Atributos y unidades de Linux](https://docs.kernel.org/power/power_supply_class.html)

## Comprobación en Steam Deck LCD u OLED

El plugin usa la interfaz de baterías de Linux en ambos modelos. La presencia de medidores y la presentación de avisos dependen del dispositivo y de SteamOS. La validación automatizada se realizó en Ubuntu bajo WSL2 con lecturas y APIs de Decky simuladas. La instalación y las notificaciones en juegos quedan pendientes de comprobación física en LCD y OLED.

1. Abre un juego, entra en el panel y pulsa **Test Notification**. Cierra el panel en menos de cinco segundos. Debe aparecer una sola notificación de prueba sobre el juego. Comprueba que SteamOS permita las notificaciones emergentes.
2. Para una prueba de descarga corta, si la batería está al 55%, guarda un límite de 52% y un margen de 2 puntos. Deja que el monitor tome una lectura inicial. Con el panel cerrado, comprueba los avisos al 54% y al 52%. Para probar la carga, conecta el cargador y elige un límite unos puntos por encima del nivel actual.
3. Suspende y reanuda la consola cerca de un límite y vuelve a abrir el panel. Comprueba que no aparece un aviso repetido y que la estimación se recupera tras nuevas lecturas. Reinicia Decky y verifica los límites guardados.

## Desarrollo

En Ubuntu 24.04 se usaron Python 3.12, Node.js 22 y pnpm 9. Desde la raíz del repositorio ejecuta

```sh
pnpm install --frozen-lockfile
python3 -m unittest discover -s tests -v
python3 -m py_compile main.py backend/*.py
pnpm exec tsc --noEmit
pnpm run build
node --test tests/notifications.test.mjs
git diff --check
python3 tools/package.py
```

El ZIP generado queda en `out/`. Contiene el frontend compilado, `main.py`, los metadatos, la licencia y los módulos de batería bajo `py_modules/backend/`, el directorio que Decky incorpora a la ruta de importación. [Carga de plugins en Decky](https://github.com/SteamDeckHomebrew/decky-loader/blob/main/backend/decky_loader/plugin/sandboxed_plugin.py)

Licencia BSD de tres cláusulas. Se conservan los avisos de atribución en `LICENSE`.
