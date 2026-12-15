# Glamping Inspira · catálogo con buscador

Catálogo web para un glamping chico frente al lago (alias **Glamping Inspira by Visionnaire**). Cada persona busca, filtra, guarda una unidad con servicios y excursiones, y arma una sola consulta para compartir por WhatsApp. Es una demo de una sola sesión, con datos sintéticos guardados en el navegador (localStorage). No hay cuentas, reservas reales, pagos ni mensajería automática.

- **Stack:** React 19, Tailwind CSS 4, Vite, localStorage, Vitest
- **Idioma:** español rioplatense
- **Vista previa:** https://insvne133.github.io/Marchese-Kodarvia/ (también en `/glamping/`, el enlace de la primera entrega; GitHub Pages, se publica en cada push a `main` con `.github/workflows/deploy.yml`).
- **Repositorio:** https://github.com/insvne133/Marchese-Kodarvia (el catálogo es el único proyecto y está en la raíz).

## Uso local

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # pruebas de dominio (Vitest)
npm run build    # genera dist/
npm run semilla  # regenera src/domain/semilla.json con el motor real
```

## Dónde está cada cosa

```
./
├── .github/workflows/   pruebas en cada PR y publicación en GitHub Pages
├── index.html, vite.config.js, package.json
├── public/fotos/          fotos WebP con licencia libre (ver Créditos)
├── scripts/generar-semilla.mjs
└── src/
    ├── main.jsx, App.jsx  arranque, encabezado, selector de perfil y navegación
    ├── estado.jsx         contexto de React: estado, guardado y conflictos entre pestañas
    ├── ui.jsx, index.css  componentes comunes y tokens de color y tipografía
    ├── fotos.js           créditos de cada foto
    ├── pantallas/         una pantalla por archivo (Catálogo, Ficha, Lista, Solicitudes, Propuestas, Panel, Recuperación, Créditos)
    └── domain/            lógica sin React: catálogo, búsqueda, lista, mensaje, disponibilidad,
                           motor de comandos, esquema y migración, persistencia, conciliación,
                           semilla y pruebas (*.test.js)
```

## Qué está simulado

No se conecta ningún servicio externo. Todo lo que parece un envío es local:

| Funcionalidad | Cómo se comporta |
|---|---|
| **Compartir por WhatsApp** | Abre `https://wa.me/?text=…` con el texto de la consulta, sin número de destino. No se envía nada solo: la persona elige el contacto en WhatsApp. |
| **Copiar texto** | Copia el mismo texto al portapapeles del navegador. |
| **Guardar como solicitud** | Crea la solicitud en localStorage. No se manda correo ni aviso a nadie. |
| **Reservas y estadías** | Bloquean cupos dentro de la demo. No hay cobros, señas ni pasarela de pago. |
| **Perfiles Operación, Revisor y Auditor** | Se eligen en el encabezado, sin contraseña. Los permisos se validan en el motor, no son seguridad real. |
| **Cambio en otra pestaña y fallo de guardado** | Botones del **Panel** que simulan un conflicto de revisión y un error de localStorage para probar la recuperación. |
| **Exportar CSV** | Descarga un archivo generado en el navegador. |

## Datos de ejemplo y cómo reiniciarlos

La primera vez que se abre la app se cargan datos sintéticos (13 ítems del catálogo, solicitudes, una reserva, una estadía y dos propuestas; ver [Semilla](#semilla)). Se guardan en estas claves de localStorage:

- `glamping-inspira:estado`: catálogo, solicitudes, reservas, eventos y comandos
- `glamping-inspira:lista`: la lista de interés
- `glamping-inspira:perfil`: el perfil elegido

Para volver al estado inicial hay dos caminos:

1. **Desde la app:** pantalla **Conciliación** (`#/conciliacion`), sección **Copias y recuperación**, botón **Reiniciar datos de ejemplo…** y luego **Sí, reiniciar**. Vacía también la lista de interés. (Si la copia guardada está dañada, la app muestra la pantalla de recuperación con la opción **Empezar de cero con los datos de ejemplo…**.)
2. **Desde el navegador:** DevTools → Application → Local Storage → borrar las claves que empiezan con `glamping-inspira:` y recargar. También sirve pegar en la consola `Object.keys(localStorage).filter(k => k.startsWith('glamping-inspira:')).forEach(k => localStorage.removeItem(k))` y recargar.

## Recorrido rápido para revisar

1. Abrí la vista previa en un celular o con el navegador a 360 px.
2. En **Catálogo**, buscá «piramide» y combiná «jacuzzi» con el filtro **Servicios**.
3. Elegí una llegada en noviembre y activá **Solo lo disponible en mi llegada**: se ocultan Arrayanes y Cerro Bayo.
4. Guardá una unidad y dos servicios, elegí otra unidad (aviso de reemplazo) y en **Mi lista** cambiá las noches.
5. Probá **Compartir por WhatsApp** y **Copiar texto**, recargá la página y la lista sigue ahí.
6. Con el perfil **Operación**, tocá **Guardar como solicitud**. Pasá a **Revisor**, tomala en revisión y resolvela.
7. En **Conciliación**, mirá que todo coincida y probá **Hacer fallar el próximo guardado** y **Simular cambio desde otra pestaña**.
8. Para la migración, descargá la **copia v1 de prueba** y restaurala desde el mismo panel.

## Pantallas

| Ruta | Qué hace |
| --- | --- |
| `#/` | Portada: unidades, servicios incluidos, excursiones, cómo armar la consulta y preguntas frecuentes |
| `#/catalogo` | Buscador (nombre y descripción, sin mayúsculas ni tildes) combinado con filtro por tipo y por disponibilidad para la fecha de llegada |
| `#/item/:id` | Ficha con detalles, botón de lista y, en unidades, consulta de disponibilidad por entrada/salida/huéspedes |
| `#/lista` | Lista de interés: fecha, noches, huéspedes, total estimado, **Compartir por WhatsApp**, **Copiar texto** y **Guardar como solicitud** |
| `#/solicitudes` | Solicitudes de seguimiento con filtro por estado |
| `#/solicitudes/:id` | Detalle: datos, instantánea del catálogo, reserva con precio congelado, notas internas, historial y acciones |
| `#/propuestas` | Propuestas de corrección (solicitud, reserva o catálogo) y su decisión |
| `#/conciliacion` | Indicadores, conciliación eventos/ficha/exportación, CSV, comandos, copias, restauración y simulación de fallos |
| `#/creditos` | Atribución de fotos |

El selector **Perfil de demo** (Operación, Revisor, Auditor) está en el encabezado. Son perfiles locales: no son autenticación ni permisos reales.

## Reglas del catálogo

- Unidades (por noche, para 2, desayuno incluido): Domo geodésico $185.000, Burbuja transparente $210.000, Pirámide de vidrio $240.000.
- Servicios incluidos (suman $0): desayuno, jacuzzi exterior compartido (18:00 a 23:00), fogón, parrilla compartida (turno de 2 h) y SUM.
- Excursiones por persona (de ejemplo): Puente del lago Correntoso (sin cargo), Siete Lagos $65.000, Cascada $28.000, Arrayanes $52.000 (solo verano) y Cerro Bayo $45.000 (solo verano).
- Temporada: 1/11/2026 al 28/3/2027 (domingo de Semana Santa), editable en `src/domain/catalogo.js`. Los dos límites son inclusivos. «Solo verano» es del 1/12 al último día de febrero.
- Total estimado = unidad × noches + excursiones × 2 personas. Si la llegada cae fuera de temporada, la consulta no se arma y se avisa en pantalla.
- Una sola unidad en la lista: elegir otra la reemplaza con aviso. Servicios y excursiones sin límite.
- Al abrir por primera vez se carga la semilla, solo si no existe la clave `glamping-inspira:estado`. La lista vive en `glamping-inspira:lista`.

## Modelo de dominio

```
CatalogoItem (UNI-*, SER-*, EXC-*) ─┐
                                    ├─< Solicitud (SOL-0001) ── 0..1 ── Reserva (RES-0001)
Config (temporada, zona, personas) ─┘        │                           │
                                             └──< Propuesta (PROP-0001) >┘ ──> Ajuste (AJU-0001)
Comando (id, tipo, entidad, actor, instante, revisionEsperada, datos) ──< Evento (EVT-0001)
```

- **Dato editable:** catálogo (precio, archivado), configuración, datos de una solicitud abierta (solo con propuesta aprobada).
- **Cálculo derivado:** total de la lista, disponibilidad, noches, indicadores y conciliación. Nunca se guardan contadores: los ids correlativos salen del máximo existente.
- **Instantánea histórica:** `solicitud.instantanea` (ítems y precios al guardar la consulta) y `reserva.precioCongelado` (precio vigente al confirmar). Los cambios de tarifa posteriores no los tocan; los cálculos nuevos usan la tarifa vigente.

### Transiciones

| Entidad | Desde | Hacia | Quién |
| --- | --- | --- | --- |
| Solicitud | Recibida | En revisión, Anulada (con motivo) | Revisor |
| Solicitud | En revisión | Resuelta (crea reserva), Anulada (con motivo) | Revisor |
| Solicitud | Resuelta, Anulada | (final, no se edita) | nadie |
| Reserva | reservada | consumida (estadía cumplida) | Operación |
| Reserva | reservada | liberada (solo por ajuste aprobado) | Revisor, a propuesta de otro actor |
| Propuesta | pendiente | aprobada o rechazada (motivo obligatorio al rechazar) | Revisor distinto del creador |

Una reserva **reservada** ocupa cupo; **consumida** es la estadía cumplida (también ocupó esas noches); **liberada** ya no ocupa. Los estados finales no vuelven a consumir recursos.

### Reglas que nunca se rompen

1. Ningún comando muta el estado recibido: se valida id, permiso, revisión esperada, referencias y estado previo, y recién entonces se arma el estado nuevo.
2. Mismo id y mismos datos: un único efecto y el mismo resultado. Mismo id con otros datos: rechazo sin escritura.
3. Revisión esperada distinta de la vigente: `CONFLICTO_REVISION` sin escritura.
4. Una estadía ocupa las noches de entrada a salida, **salida excluida**. Los huéspedes no superan la capacidad de la unidad (2). Crear una solicitud consulta disponibilidad y **confirmarla la revalida**.
5. Una propuesta no mueve recursos. Su creador no puede decidirla. Aprobar exige que el registro siga en la versión de partida.
6. Una corrección aprobada crea un **Ajuste** vinculado a la propuesta y un evento nuevo; los eventos anteriores no se reescriben.
7. Archivar oculta el ítem de listas y contadores activos sin borrarlo. No se borran registros confirmados o referenciados.

### Perfiles de demo

| Perfil | Actor sintético | Puede |
| --- | --- | --- |
| Operación | Lucía Ferro (demo) | Flujo original (catálogo, lista, consulta), guardar solicitudes, notas, registrar estadías, proponer cambios |
| Revisor | Tomás Quiroga (demo) | Tomar en revisión, resolver, anular, notas, proponer y decidir propuestas ajenas |
| Auditor | Marina Paz (demo) | Ver conciliación, historial, exportar. No cambia datos |

Los permisos se aplican en el motor (`PERMISOS` en `src/domain/motor.js`), además de ocultar botones. No es seguridad real del navegador.

## Persistencia y recuperación

- Clave propia: `glamping-inspira:estado`, con `{ schemaVersion: 2, revision, entidades, eventos, comandos }`.
- `ejecutarYGuardar` aplica el comando, persiste **una vez** y recién después informa éxito. Si `setItem` falla, devuelve el estado anterior: la pantalla conserva el borrador y el mismo id de operación para reintentar.
- **Migración v1 → v2:** una copia `{ schemaVersion: 1, entidades }` pasa a `revision: 1`, `eventos: []`, `comandos: []`, con los mismos ids y cantidades. La copia migrada se valida completa antes de reemplazar nada.
- Una copia desconocida, truncada, con ids duplicados o referencias inexistentes se rechaza completa: no hay restauración parcial ni resiembra automática. Si la copia guardada está dañada, la app muestra una pantalla de recuperación.
- Restaurar pide confirmación y solo toca la clave de esta app.
- Si otra pestaña guarda, la app trae el estado nuevo, avisa y rechaza comandos con la revisión vieja hasta que la persona confirma que revisó.
- localStorage no garantiza exclusión entre computadoras.

En **Conciliación** hay botones para descargar una copia v1 de prueba, hacer fallar el próximo guardado y simular un cambio desde otra pestaña.

## Semilla

`src/domain/semilla.json` se genera con `npm run semilla`, aplicando con el motor real los antecedentes de `src/domain/base.js`:

- 6 comandos: 5 aplicados con revisiones 1 a 5 (3 solicitudes, una tomada en revisión y resuelta con la reserva RES-0001) y 1 rechazado por capacidad (4 huéspedes en el Domo), sin evento de dominio.
- 2 propuestas sobre registros existentes: PROP-0001 pendiente (sumar una noche a SOL-0002) y PROP-0002 rechazada (3 huéspedes en la Pirámide), con creador y decisor distintos.
- Al cargar la app los antecedentes **no** se vuelven a ejecutar: se lee la instantánea tal cual.
- No se cargaron cierres porque el flujo de este proyecto no tiene cierres de período.

## Conciliación e indicadores

`conciliar()` reconstruye desde los eventos el importe confirmado, las noches reservadas, la cantidad de reservas y las solicitudes por estado, y lo compara con la ficha (entidades) y con la exportación CSV releída, con el mismo filtro por unidad. Cada diferencia se muestra con su valor, sin forzarla a cero. Los indicadores (tasa de resolución, promedio de noches, ocupación) muestran **Sin datos** cuando el denominador es cero.

## Pruebas

`npm test` corre 39 pruebas en `src/domain/*.test.js`, con reloj fijo:

| Criterio | Prueba |
| --- | --- |
| 1–3 Buscador, tipo + texto, «Solo en verano» en noviembre | `dominio.test.js › Buscador y filtros` |
| 4–6 Lista, total, reemplazo de unidad, texto de WhatsApp | `dominio.test.js › Lista de interés y total` |
| 8 Del 10 al 12 ocupa 10 y 11; entrar el 12 no se solapa; 3 huéspedes bloqueado | `dominio.test.js › Caso «Domos por intervalo y ocupación»` |
| 9 Idempotencia por id | `motor.test.js › 1. Idempotencia` |
| 10 Revisión desactualizada y requisito inválido | `motor.test.js › 2. Revisión desactualizada` |
| 11 Fallo del adaptador, migración y copias inválidas | `motor.test.js › 3.` y `4.` |
| 12 Ajuste vinculado sin reescribir antecedentes; precio congelado | `motor.test.js › Flujo completo, permisos y propuestas` |
| 13 Conciliación con filtros; «Sin datos» | `motor.test.js › 5.` |
| 14 Propuesta sin mover recursos; creador no aprueba; Auditor y Revisor invocando el motor | `motor.test.js › Flujo completo, permisos y propuestas` |

También se recorrió la app con Playwright a 360 px de ancho (buscador, filtros, lista, recarga, WhatsApp, fallo de guardado y reintento, revisión, propuestas, conflicto entre pestañas), sin scroll horizontal ni errores de consola.

## Créditos de fotos

Fotos ilustrativas de Wikimedia Commons; **no son del predio real**. Se redimensionaron y convirtieron a WebP sin alterar el contenido. Las obras CC BY-SA mantienen su licencia original.

| Archivo | Autor | Licencia | Fuente |
| --- | --- | --- | --- |
| `hero-lago.webp` | Emilio Küffer | CC BY-SA 2.0 | [Atardecer sobre el Nahuel Huapi](https://commons.wikimedia.org/wiki/File:Atardecer_sobre_el_Nahuel_Huapi_(25105053239).jpg) |
| `domo.webp` | Overuserlog | CC0 1.0 | [Glamping dome with hot tube](https://commons.wikimedia.org/wiki/File:Glamping_dome_with_hot_tube.jpg) |
| `burbuja.webp` | Alidrunela12 | CC BY 4.0 | [Aurora-Igloo-Hella-Iceland](https://commons.wikimedia.org/wiki/File:Aurora-Igloo-Hella-Iceland.jpg) |
| `piramide.webp` | Geremias Bustos | CC BY-SA 4.0 | [Lago Nahuel Huapi, Villa La Angostura](https://commons.wikimedia.org/wiki/File:Lago_Nahuel_Huapi,_Villa_La_Angostura.jpg) |
| `jacuzzi.webp` | Thomas Quine | CC BY-SA 2.0 | [Beautiful hot tub at Leirubakka](https://commons.wikimedia.org/wiki/File:Beautiful_hot_tub_at_Leirubakka_(3551078299).jpg) |
| `fogon.webp` | Leon Bovenkerk | CC BY-SA 2.0 | [A simple campfire](https://commons.wikimedia.org/wiki/File:A_simple_campfire.jpg) |
| `correntoso.webp` | Guiller Carrió | CC BY-SA 4.0 | [Puente sobre el río Correntoso](https://commons.wikimedia.org/wiki/File:Puente_sobre_el_r%C3%ADo_Correntoso,_Villa_la_Angostura,_Neuqu%C3%A9n.jpg) |
| `sietelagos.webp` | Cholacopo | CC BY-SA 4.0 | [Lago Espejo, Ruta de los siete lagos](https://commons.wikimedia.org/wiki/File:Lago_Espejo._Ruta_de_los_siete_lagos._Neuqu%C3%A9n.jpg) |
| `cascada.webp` | Claudio Elias | Dominio público | [VillaLaAngostura026](https://commons.wikimedia.org/wiki/File:VillaLaAngostura026.JPG) |
| `arrayanes.webp` | Nicolás (Flickr) | CC BY-SA 2.0 | [Bosque de arrayanes](https://commons.wikimedia.org/wiki/File:Bosque_de_arrayanes_(29463403005).jpg) |
| `cerrobayo.webp` | LuigiStudio | CC BY-SA 4.0 | [Verano en Cerro Bayo](https://commons.wikimedia.org/wiki/File:Verano_en_Cerro_Bayo.jpg) |
| `sendero.webp` | Claudio Elias | Dominio público | [VillaLaAngostura018](https://commons.wikimedia.org/wiki/File:VillaLaAngostura018.JPG) |

Desayuno, parrilla y SUM no tienen foto: usan una ilustración con la paleta. Tipografías Fraunces y Nunito Sans (SIL OFL) servidas desde el propio sitio con `@fontsource`.

## Identidad visual

Paleta del briefing: bosque `#1F3B2D` (unidades, textos), lago `#2F6E8F` (excursiones), niebla `#DCE8E1`, arena `#F7F4EE` (fondo), dorado `#C9A66B` (acentos, «Solo en verano») y tinta `#2B2B2B`. Títulos en Fraunces, texto en Nunito Sans. Fichas ordenadas por tipo, como una guía de campo de bolsillo.
