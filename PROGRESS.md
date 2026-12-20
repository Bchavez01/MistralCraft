# Registro de desarrollo

## 10 de diciembre de 2026 · F5, sesión 5.5

Se inventariaron la distribución de Prism, los JAR, scripts activos, árboles de configuración y ProbeJS, registros y documentos. Los cuatro PDF v0.1 contienen 4, 7, 17 y 18 páginas respectivamente. La referencia histórica Forge 1.20.1 requiere revalidación en el entorno NeoForge real. La segunda ratificación fundacional sigue pendiente.

| Evidencia | Resultado | Pendiente |
| --- | --- | --- |
| Estática, catálogo | 64 identificadores ordenados y únicos extraídos del catálogo vigente, primero CTR-01 y último CTR-64. Dos pendientes expresos. | Verificar cada mecanismo antes de habilitar su ficha. |
| Estática, scripts y logs | Carga de cuatro scripts de servidor con cero errores y avisos en el registro observado. Existe un kit administrativo y una receta de tierra a diamante en prueba.js. | Mantener utilidades DEV fuera del paquete final. |
| Local histórica, P00 | Fundador validó persistencia individual/global tras reinicio. Registro KubeJS muestra 12/17. | Medir recuperación ante interrupción durante escritura en el motor futuro. |
| Local histórica, P01 v0.4 | Fundador validó activación, bioma, UUID, premios simulados, expiración, consulta y reinicio. | Permisos, cuatro participantes, parciales, desempate, FTB y economía. |
| Simulación y multijugador | Sin ejecuciones nuevas. | Protocolos de PLAN.md. |

Antecedentes de Rhino comunicados por el fundador: redeclaraciones de const y fallo de getUUID(). La referencia P01 usa let y getUuid(). Se conservaron ambos scripts. P02–P06 están en diseño. Próxima entrada: registrar aprobación y después resultados del motor mínimo y de P02.

## Motor mínimo y P02 · aprobación e implementación

El fundador aprobó el plan. Se implementaron publicación DEV de CTR-15 en C3, activación personal, atribución provisional de daño al Wither, cierre por víctima, expiración y recibos simulados consultables después de republicar. En esa revisión, el paquete privado se generaba fuera de minecraft/. P00 y P01 siguen siendo las referencias locales.

Se ejecutaron node --check y private/probar.cjs sobre el archivo instalable. La simulación comprobó dos colaboradores elegibles, umbral exacto, radio, dimensión, exclusión de daño ambiental y de un jugador sin activar, sobreimpacto final limitado por vida, reintento de eventos, recarga del motor con el mismo estado serializado, vetos de plantillas y repetición por capítulo. El reinicio simulado reconstruye JavaScript desde una cadena en memoria. Persistencia física, orden de eventos de mods, OP/no OP y cuatro jugadores requieren ensayo local. P03–P06 siguen pendientes.

## Auditoría de rutas de la instancia antes del traslado

Los cuatro PDF de Fase 4 están en `minecraft/docs/`. Se extrajo texto de las 46 páginas y se verificó la secuencia CTR-01 a CTR-64 en F4-D04. P00 y P01 están en `minecraft/kubejs/server_scripts/` y sus SHA-256 coinciden con la línea base. P02 se encuentra en `private/kubejs/server_scripts/mistral_dev.js` como paquete pendiente de instalación. Se corrigieron las referencias relativas en la planificación y el informe. La auditoría solo modificó documentación.

## Traslado e instalación de P02

La raíz de desarrollo pasó a ser la carpeta del juego. Se cotejaron por SHA-256 los tres documentos de planificación y los siete archivos de la antigua carpeta private antes y después de moverlos. El respaldo previo en `dev/respaldos/antes-P02-20261210-193955.zip` contiene las tres carpetas de scripts KubeJS, las fuentes y herramientas originales y la planificación anterior. El ZIP se verificó archivo por archivo.

Se instaló `kubejs/server_scripts/mistral_dev.js`. El comando /mcdev usa la clave de persistencia mistral_viii_dev_v1 para el motor. P00 conserva sus contadores y P01 su clave mistral_p01_dev y su comando /mistralp01. Se comprobó un único registro de beforeHurt, afterHurt y death para Wither, más el registro de comandos con raíz propia. Las pruebas se realizaron en Node y por inspección de archivos. Quedan pendientes la carga en Rhino, el combate real y la concurrencia multijugador.

## P02 · resultado local del fundador

El fundador confirmó que P02 (CTR-15, Wither) funcionó en el servidor integrado de MistralCraft DEV. El registro de KubeJS muestra la carga de mistral_dev.js y de 5/5 scripts de servidor con cero errores y cero advertencias. La confirmación cubre el ensayo local en conjunto. La atribución entre jugadores reales sigue pendiente.

## 13 de diciembre de 2026 · P03–P06 instalados para ensayo

El motor compartido incorpora CTR-12, CTR-52, CTR-21 y MAG-I-04. Conserva la clave y el formato de las publicaciones de P02. Las dos suites Node pasaron sobre el archivo instalable. Rhino 2101.2.8-build.91 permitió reproducir y corregir un fallo en el que los comandos de obra capturaban la última operación del bucle. Se repitió la prueba con una función por operación. Los hashes de P00 y P01 coinciden con sus referencias.

Las pruebas locales de P03–P06 dentro de Minecraft quedan pendientes. [Comandos, chequeos y resultados esperados](docs/F5_Chequeos_P00-P06.md)

P05 · El fundador confirmó en MistralCraft DEV la activación de CTR-21, el control del cofre y la fabricación manual de una unidad. Quedan pendientes la retirada por lote con Mayús, la automatización y el recibo al llegar a 64.

## 14 de diciembre de 2026 · Guardado, carrera de bioma y libro de Exploración

Trabajo en la rama `base-libros-contratos`. P00 y P01 sin cambios. Copia previa en `dev/respaldos/antes-base-20261214/`.

| Cambio | Evidencia simulada en Node | Pendiente en Minecraft |
| --- | --- | --- |
| Guardado por partes de 20.000 caracteres. Antes, un estado de más de 65.535 bytes podía perderse. | Estados grandes de CTR-21 (40 jugadores) y Ars (3.000 lanzamientos) sobreviven al reinicio. Con el arreglo desactivado, la prueba falla. | Guardar y reabrir un mundo. |
| Los estados antiguos se leen sin conversión. Una clave vacía o incompleta detiene la operación. | Lectura, ampliación y reducción. | Abrir el mundo DEV con publicaciones anteriores. |
| CTR-01: `/mcdev bioma`, participación automática, tres ganadores, retención de empates y cancelación. | Permisos, salida previa, reinicio, vencimiento, cuatro llegadas simultáneas. | Biomas reales y varios jugadores. |
| Libro de Exploración, nivel I, 15.000 CC y 21 PG simulados. | Activación previa, dos aldeas distintas, premio único, reinicio. | Detección real de aldeas y biomas. |
| CTR-12, CTR-21 e Iron's consultan la publicación activa antes de procesar el evento. | Suites anteriores superadas. | Medir rendimiento. |
| CTR-52: quien integró un equipo o cobró un hito no evalúa esa obra. | Rechazo tras abandono. | Ensayo con inspector real. |

El archivo nuevo aún no se ha cargado en Minecraft. Una versión anterior del script no puede leer un estado ya repartido en partes: restaurar la copia del mundo si se vuelve atrás.

### Comprobación contra una segunda instancia (CurseForge, Minecraft 1.21.1, NeoForge 21.1.268)

- **Rhino 2101.2.8-build.91.** El archivo completo se ejecutó con servidor simulado: carrera, empate, cancelación, libro de Exploración, guardado por partes y límite de evidencias.
- **Firmas.** `javap` confirma en Minecraft 1.21.1 los métodos usados para aldeas, registro de biomas y NBT. Un texto que excede el límite se guarda como cadena vacía (`NbtIo$StringFallbackDataOutput`).
- **Aldeas.** La etiqueta `minecraft:village` incluye las de Oh The Biomes We've Gone.
- **Mods ausentes.** Blue Skies, que aporta Everbright y Everdawn. Weather2, del que dependen Cazatormentas, CTR-62 y CTR-63. Ambos mods quedan retirados por decisión del 14 de diciembre, detallada en PLAN.
- **Weather2.** Estuvo instalado el 14 de diciembre. El registro muestra `NoSuchMethodError` en `CoroUtilColor.getColors`: Weather2 2.8.7 no concuerda con CoroUtil 1.3.8.
- **Pendiente.** Carga dentro de KubeJS y ensayo en Minecraft. Con autorización se instaló `kubejs/server_scripts/mistral_dev.js`, sin otros cambios en la instancia. SHA-256 `e8804b87c3fc16b3…`.

### Primer ensayo del libro en Minecraft y paso a FTB Quests

- **Local, instancia CurseForge.** KubeJS cargó 1/1 scripts sin errores y `/mcdev libro EXP` activó el libro. La detección de aldeas falló: Rhino consideró ambiguo `getStructureWithPieceAt`. Se corrigió con la firma explícita, comprobada en Rhino sobre la clase real. Falta repetir el ensayo en el juego.
- **FTB Quests.** `dev/generar_libros.cjs` crea el capítulo desde `mc8Books`: activación con casilla, cuatro desafíos con una tarea por objetivo y nivel completo. El motor marca las tareas y sigue siendo la única autoridad de premios. El libro no contiene recompensas propias.
- **Evidencia.** El lector SNBT de FTB Library 2101.1.41 leyó los cuatro archivos. La suite y Rhino cubren activación desde el libro, marcas por jugador y repetición. Falta verlo en Minecraft.
- **Límite.** FTB Quests comparte las marcas dentro de un equipo de FTB Teams. Los premios del motor siguen siendo individuales. Ensayar con dos integrantes antes de habilitar equipos.

### Libro de Exploración completo · 14 de diciembre de 2026

- **Cambio.** Niveles I a IV, 16 desafíos, bonos de nivel y maestría: 230.000 CC y 318 PG simulados, el total de F4-D03 §2. Copia previa en `dev/respaldos/antes-libro-completo-20261214/`.
- **Niveles bloqueados.** Según F4-D01 §2, el avance se registra desde la activación y el premio se libera al completar el nivel anterior. En FTB Quests, los niveles II a IV usan `progression_mode: "flexible"`.
- **Detección.** Siete lugares: aldea, portal en ruinas del Overworld, naufragio, pirámide del desierto, ciudad antigua, monumento oceánico y stronghold. Cuentan las piezas de la estructura natural. Dos pirámides o aldeas deben tener origen distinto. Ningún mod instalado reemplaza esas estructuras.
- **Simulada, Node.** Las tres suites pasan: recorrido completo, adelanto de nivel, portal del Nether rechazado, pirámide repetida, reinicio y las 46 tareas del capítulo marcadas.
- **Estática y simulada, Rhino 2101.2.8.** Recorrido completo con servidor simulado. Firmas de estructuras y registro resueltas sobre las clases reales de Minecraft 1.21.1. FTB Library leyó las 22 misiones.
- **Recompensas visibles.** Cada misión muestra sus CC y PG como recompensa `custom` de cobro automático. No entrega nada: paga el motor. Suman 230.000 CC y 318 PG. En los niveles II a IV, la tarea "Nivel anterior completo" impide que se muestren cobradas antes de que el motor las libere.
- **Local.** El libro completo se abrió en FTB Quests (22 misiones) y la activación apareció marcada. Las recompensas visibles se añadieron después. En el ensayo se detectaron llanura, bosque, río, playa, océano y cima, y se acreditaron EXP-I-01 y EXP-I-03. La aldea se encontró, pero `level.dimension()` falló: KubeJS lo tapa con su propiedad `dimension`. Se corrigió con `getDimension()` y el simulador reproduce ahora el fallo. Tras el arreglo, el jugador repitió las aldeas y el nivel I quedó completo en FTB Quests (captura del 14 de diciembre). Falta probar una estructura buscada por identificador, como la pirámide.
- **Recorrido automático.** `/mcdev recorrido EXP` (hoy `/mcdev verificar EXP`), para OP en creativo, lleva al jugador a cada objetivo pendiente y deja que la detección normal lo acredite. Informa en el chat y en `server.log` como `[Mistral Recorrido]`. Probado con mundo simulado, incluido un bioma ausente. **Local, Mundo Pruebame, 14 de diciembre:** 17 de 18 objetivos correctos. Las siete estructuras y todos los biomas de los niveles II a IV se detectaron. El nivel II quedó completo, y los premios del nivel IV siguen retenidos mientras falta el III. La segunda pirámide no se probó: el buscador repetía la primera, situada hacia X 15.700, Z 1.760. Se amplió a 24.000 bloques. **Por decidir:** las pirámides parecen escasas con la generación instalada. Revisar si exigir dos es razonable. Es una herramienta de ensayo: congela el servidor al buscar, no usar en producción. Cada objetivo detectado se anota en `logs/kubejs/server.log` como `[Mistral Libros]`.

### Libros de Lucha, Construcción e Ingeniería · 14 de diciembre de 2026

Copia previa en `dev/respaldos/antes-cuatro-libros-20261214/`.

- **Cambio.** Tres libros nuevos con 48 desafíos: Lucha 300.000 CC y 332 PG, Construcción 210.000 y 310, Ingeniería 360.000 y 326. Todo simulado. Catálogo en `dev/src/25_catalogo_libros.js`, detección en `25_objetivos.js` y verificador en `26_recorrido.js`.
- **Simulada, Node.** `dev/probar_libros.cjs` completa cada libro: cantidades exactas, dimensión, bloques retirados, lo anterior a la activación excluido, niveles adelantados, recarga, tareas de FTB Quests, verificador y reinicio.
- **Simulada, Rhino 2101.2.8.** Expresiones de objetos, estadísticas, inventario, bajas e instalación. FTB Library leyó los cuatro capítulos, 88 misiones.
- **Estática.** Todos los objetos, iconos y avances existen en los mods instalados. Excepción: Ice and Fire, del que dependen LCH-III-04 y LCH-IV-02.
- **Local.** Instalado con Minecraft cerrado. Falta cargarlo y ejecutar `/mcdev verificar` en el juego.
- **Corrección.** Las recompensas visibles de Exploración no llegaron a cargarse en el ensayo anterior: se copiaron con el mundo abierto y FTB Quests guardó su versión antigua al salir. Se reinstalaron.
- **Reemplazo de Ice and Fire.** LCH-III-04 pide un Kobolediator o un Aptrgangr y LCH-IV-02, ahora «El señor de las llamas», pide a Ignis. Mismos premios. Los 64 desafíos pueden completarse. Evidencia estática (criaturas, vida, estructuras e iconos leídos del jar de Cataclysm 3.33) y simulada en Node. Copia previa en `dev/respaldos/antes-reemplazo-ice-and-fire-20261214/`. Pendiente: derrotarlos en el juego y la ratificación del segundo fundador.
- **Ensayo de Lucha en el juego, Mundo Pruebame, 14 de diciembre.** 5 de 26 objetivos correctos: fabricar funciona, las bajas no. Tres causas, corregidas:
  - KubeJS renombra `DamageSource.getDirectEntity()` a `getImmediate()`. El registro de bajas fallaba siempre, también a mano.
  - `advancement`, `give` y `clear` rechazan un UUID como jugador. La incursión no se concedía y la activación no revocaba avances. También habría afectado a Ingeniería y Construcción. Ahora se usa `execute as <uuid> run … @s`.
  - Ancient Remnant no moría en el verificador: puede aparecer dormido e inmune. El verificador usa ahora `generic_kill` a nombre del jugador.
- **Prevención.** Se leyó la lista completa de métodos renombrados por KubeJS 2101.7.2. `dev/probar_libros.cjs` rechaza los originales y las órdenes con UUID. Pasan los cuatro libros. Copia previa en `dev/respaldos/antes-arreglo-bajas-20261214/`.
- **Lucha repetida en el juego, 14 de diciembre, 16:28.** Local, un jugador: 26 de 26 objetivos, cuatro niveles y maestría, 300.000 CC y 332 PG simulados según los avisos del chat, sin errores en el registro. Los premios adelantados esperaron a su nivel. El Kobolediator y el Ancient Remnant se acreditaron al principio porque seguían vivos desde el ensayo anterior. Pendiente a mano: bajas con espada y arco, fabricación en la mesa, una incursión real, el Aptrgangr y multijugador.
- **Contador de bajas.** Cada baja que cuenta para un libro activo muestra su avance sobre la barra de objetos, por ejemplo «zombis 3/30». Local, 14 de diciembre: el fundador confirmó en el juego que las bajas a mano cuentan.
- **Lucha a mano, 14 de diciembre.** Local, un jugador: bajas con espada y arco, saqueadores y vindicadores, e incursión real ganada. El libro marcó «Protector de los aldeanos» y «Héroe de la aldea» y retuvo sus premios hasta cerrar el nivel anterior. La revocación del logro al activar también funcionó. La fabricación a mano también contó: el registro muestra la espada de hierro a las 17:17. El avance se conservó al salir y volver al mundo, según el fundador. Pendiente: Mayús + clic y multijugador.
- **Construcción en el juego, 14 de diciembre, 17:20.** Local, verificador: 41 de 43. Fallaron CON-II-01 (3/6) y CON-III-03 (3/8). Causa deducida: inventario casi lleno (4 huecos libres en el guardado de las 17:17), lo entregado de más cayó al suelo. El verificador exige ahora 10 huecos libres. Libro reiniciado y repetido con espacio: 43 de 43, maestría completa, 210000 CC y 310 PG simulados según el chat. A mano contaron 64 tablones con Mayús + clic y un sofá colocado (registro, 17:27). Pendiente a mano: cortapiedras.
- **Contador ampliado.** También avisa al colocar, fabricar y reunir, hasta tres objetivos a la vez. Motivo: un sofá contó como 1/2 sin ninguna señal. Evidencia simulada.
- **Cortapiedras.** El fundador comprobó que no contaba. Evidencia estática: `StonecutterMenu.quickMoveStack` no suma a la estadística con Mayús + clic. El motor compara cada tick el material gastado y las piezas obtenidas, solo con el cortapiedras abierto, y acredita la diferencia. Simulado: no duplica el clic normal ni cuenta objetos recogidos. `instanceof` y el campo del menú, comprobados en Rhino real. Sin repetir en el juego: el fundador decidió darlo por bueno y seguir. Copia previa en `dev/respaldos/antes-cortapiedras-20261214/`.
- **Ingeniería en el juego, 14 de diciembre.** Local, verificador: 30 de 30, maestría completa, 360000 CC y 326 PG simulados según el chat. El verificador concede los avances de Create. Pendiente a mano: una máquina real, por ejemplo la rueda hidráulica.

### Siete libros con mods · 14 de diciembre de 2026

Copia previa en `dev/respaldos/antes-siete-libros-20261214/`. Fuente: *Libro de Maestrías v0.2*, entregado por el fundador. Cazatormentas (TOR) queda fuera porque Weather2 se retiró.

- **Cambio.** MAG, BRU, REL, SEG, NOC, DIM y VID, 112 desafíos. Totales simulados: MAG 320.000 CC y 328 PG, BRU 360.000 y 334, REL 305.000 y 328, SEG 320.000 y 312, NOC 295.000 y 316, DIM 390.000 y 322, VID 230.000 y 308. Catálogo en `dev/src/25_catalogo_mods.js`; detección de mods en `25_objetivos_mods.js`. Nuevos tipos de objetivo: hechos de mods, lecturas de mods, Curios, montar y edificios de MCA. Rutas A/B por desafío en MAG, NOC y VID. Requisitos de otros libros por nivel: el premio espera, el progreso sigue.
- **Estática.** Todos los objetos, bloques, criaturas, etiquetas e iconos existen en los mods instalados. Las API de MCA, Relics, Curios, Ars Nouveau, Iron's Spells y Vampirism se leyeron de sus jar con `javap`.
- **Simulada, Node.** `node dev/probar_libros.cjs` completa los once libros, también la ruta B y los requisitos. Pruebas propias de los ganchos: cofre natural abierto, cosecha madura e inmadura, cuervo domado, reforzador, jefe compartido y aldeano de MCA. Pasan `probar`, `probar_resto` y `probar_base`.
- **Simulada, Rhino 2101.2.8.** El archivo instalable carga, activa los siete libros, muestra rutas y requisitos y registra un bloque roto. Sin las clases de los mods, cada lectura avisa una sola vez y el libro sigue funcionando.
- **Pendiente.** MAG-IV-03 B: el Arcane Anvil no emite ningún evento. Ensayo en el juego de cada libro con `/mcdev verificar <libro>` y `/mcdev verificar <libro> B`, y a mano: poción, hechizo, ritual, cosecha, cofre natural, reliquia, reforzador, aldeano y edificio de MCA, montar y un jefe entre dos jugadores. Ratificar las interpretaciones de F5_Libros.
- **Ensayo en el juego, 15 de diciembre de 2026.** Local, un jugador, verificador, sin errores en el registro. Magia ruta A: 33 de 33; el premio del nivel IV queda retenido por el requisito de Exploración III. Brujería: 25 de 25 y maestría completa según el chat. El verificador simula parte de los hechos de los mods, así que no reemplaza el ensayo a mano. Magia ruta B: 30 de 30, con MAG-IV-03 B pendiente como se esperaba. Antes hubo que corregir `/mcdev verificar`, que rechazaba la segunda palabra; `probar_libros.cjs` ya cubre ese límite. Reliquias: 19 de 19 según el registro, con los niveles III y IV retenidos por Lucha II y Exploración III. Seguridad: 29 de 29 y maestría completa según el chat. Jefes Dimensionales: 21 de 21, con el nivel III retenido por Lucha III; DIM-IV-04 queda sin probar en el juego porque solo cuenta tras cobrar ese nivel. Señor de la Noche: 17 de 17 y maestría completa por la ruta A y, tras reiniciar, también por la B. Vida, Sociedad y Familia: 19 de 19 y maestría completa por las rutas A y B. Los siete libros pasaron el verificador. Faltan las pruebas a mano (L18), requisitos (L19), multijugador (L20) y DIM-IV-04.
- **Libros con mods a mano, 15 de diciembre de 2026.** Local, un jugador, supervivencia. Contaron, según el guardado de las 16:09: cofre de tesoro enterrado y artefacto hallado en él (con sus premios), belladona madura y poción de curación sacada del soporte. Sin confirmar: hechizos de Ars e Iron's y charla con un aldeano de MCA, que ocurrió después de ese guardado.
- **Reforzador corregido.** El guardado no mostraba ninguna posición reforzada. Evidencia estática: SecurityCraft convierte el bloque y cancela `LeftClickBlock` con prioridad normal, la misma del evento de KubeJS, que podía no recibirlo. El motor escucha ahora el evento original con prioridad `highest`. Repetido en el juego el 15 de diciembre: 2 posiciones reforzadas en el guardado. También contaron a mano un hechizo de Iron's y varios de Ars Nouveau. Copia previa en `dev/respaldos/`.
- **Aldeanos de MCA corregidos.** Hablar con ellos no contaba. Evidencia estática: MCA atiende el clic en `interactAt`, y `EntityInteract`, el evento de KubeJS, nunca llega. El motor escucha ahora `EntityInteractSpecific`. Afectaba a las charlas y a los corazones. Repetido en el juego el 15 de diciembre: el clic cuenta según el fundador, y el registro muestra «aldeano con 10 corazones» a las 16:21. **Decisión del fundador:** basta abrir el menú del aldeano, sin elegir ningún diálogo.
- **Requisitos entre libros, 15 de diciembre de 2026.** Local, un jugador. Al completar Lucha III con el verificador, DIM pagó en el mismo instante (16:30:18) los premios retenidos de los niveles III y IV, una sola vez cada uno. DIM-IV-04, que empieza a contar desde ese momento, se completó después con 4 tipos de jefe en 3 dimensiones: maestría completa de DIM según el chat. El libro de FTB Quests de DIM coincidía con el motor. El fundador salió del mundo y volvió a entrar: Magia conservó sus 7 hechizos (1 ofensivo y 6 de utilidad) y su capítulo de FTB Quests se ve bien. Faltan: multijugador y MAG-IV-03 B.

### Cierre de los libros con mods · 15 de diciembre de 2026

Copia previa en `dev/respaldos/antes-cierre-maestrias-20261215/`.

- **Arcane Anvil.** MAG-IV-03 B deja de estar pendiente. El yunque no emite eventos; el motor compara cada tick, solo con su menú abierto, la pieza gastada y los hechizos del jugador. Simulado: retirar sin mejorar, recoger un pergamino mejor, repetir hechizo, pilas y cerrar el menú al instante. En el juego, 15 de diciembre: el fundador mejoró a mano tres hechizos distintos y el chat dio por hecho «Más allá de los límites», con el premio retenido por los niveles anteriores.
- **Títulos corregidos.** 104 de los 112 títulos no eran los del *Libro de Maestrías v0.2*. Ahora coinciden los 112, comparados por programa. Los premios ya coincidían.
- **Objetivos corregidos según el PDF.** SEG-IV-03 pide fabricar los 8 repetidores, no colocarlos. «Fabricar e instalar» exige ambas cosas en SEG-I-04, II-03, II-04, III-01 a III-03, IV-01 a IV-03 y NOC-III-02; BRU-II-03 exige además colocar el Candle Dipper. DIM-IV-02 exige el golpe final. REL-III-02 admite cofres de ciudad antigua.
- **Evidencia.** Simulada: `probar_libros` completa los once libros y pasan las otras tres suites; el archivo carga en Rhino 2101.2.8. Repetido en el juego con el verificador el 15 de diciembre: SEG 40 de 40 y NOC ruta A 20 de 20, ambas con maestría completa según el chat. Sin repetir tras los cambios: BRU-II-03 y DIM-IV-02.
- **Ruta única, decisión del fundador.** Se sigue el PDF: en Magia y Noche, el primer desafío con rutas completado fija la ruta de todo el libro; la otra deja de contar y de mostrarse en el estado. Lo cobrado antes se conserva. NOC III exige Magia II al vampiro y Lucha II al cazador. Vida sigue permitiendo mezclar. Simulado en Node (once libros, ambas rutas, fijación, avance parcial, libros anteriores y requisitos) y carga en Rhino. En el juego, 15 de diciembre, local, un jugador, sin errores en el registro: los dos libros ya empezados quedaron fijados al recargar (Magia B, Noche A); Noche desde cero fijó la B con un solo aviso y terminó 18 de 18 con maestría completa; la ruta A se rechazó en ambos. Sin ensayar a mano: el premio de NOC III retenido por el requisito propio de cada ruta (solo simulado). Copia previa en `dev/respaldos/antes-ruta-unica-20261215/`.
- **Un capítulo por ruta, decisión del fundador.** Reemplaza la fijación por primer desafío: en Magia y Noche la ruta se elige al activar. Cada una tiene su capítulo; ambas activaciones cuelgan de la misión «Elige tu ruta», con `max_completable_dependents: 1`, y FTB Quests bloquea la descartada. Vida sigue en un capítulo con rutas mezclables. Además, en Magia solo cuentan los hechizos y grimorios de la ruta elegida; antes valían los de ambos mods. Evidencia estática: la exclusión y su propagación, leídas en el código de FTB Quests 2101.1.41. Simulada: los once libros, ambas rutas, los dos capítulos, reinicio y rechazo de la ruta descartada; carga en Rhino. En el juego, 15 de diciembre, local, un jugador, capítulos instalados y sin errores en el registro: ambos libros activados desde FTB Quests; Magia · Ars Nouveau 33 de 33, con el nivel IV retenido por Exploración III, y Noche · Vampiro 20 de 20 con maestría completa. El guardado de FTB Quests no tiene ninguna tarea de los capítulos descartados. Tras reiniciar, Magia · Iron's Spells 31 de 31 y Noche · Cazador 18 de 18 con maestría completa; en los capítulos descartados solo consta la misión «Elige tu ruta». Captura del fundador: con Vampiro completo, Cazador aparece en gris en la lista. El reinicio deja en el guardado de FTB Quests las marcas de premio cobrado y tareas del formato anterior; no afectan al motor. Copia previa en `dev/respaldos/antes-libros-por-ruta-20261215/`.

### Cinco oficios · 15 de diciembre de 2026

Copia previa en `dev/respaldos/antes-cinco-maestrias-20261215/`. Plan aprobado por el fundador, con cuatro decisiones: jabalí, encantar, mascotas y reparar (F5_Libros).

- **Programado.** CAZ, MIN, AGR, GAS y HER en el mismo motor, generador y verificador, con los números de libro 12 a 16. Son 18 capítulos de FTB Quests. Los 13 anteriores quedaron idénticos y en el archivo de textos solo hay líneas añadidas.
- **Detectores nuevos.** Minería con procedencia por chunk (`25_procedencia.js`), cría, comida, encantamientos, reparaciones, adornos, fruto unido a su tallo, fauna sin dueño y arma del proyectil.
- **Hallazgo.** Sacar con Mayús de la mesa de herrería y de la Cooking Pot entrega una pila vacía a la estadística, como en el cortapiedras: no sumaba. El motor lo compensa. En el yunque, la reparación con Mayús llega sin resultado y se decide por los materiales. Leído en los archivos del juego y de Farmer's Delight.
- **Verificador.** Minería, cosecha y cría provocan hechos reales; cada resultado indica `[REAL]` o `[SIMULADO]`. Con variedad elige solo las especies que faltan.
- **Evidencia.** Estática: 80 filas del documento v0.4 iguales en nombre y premio; todos los ID existen en los mods instalados; 2.005 ID de FTB Quests únicos. Simulada: las cuatro suites pasan, `probar_libros` con los dieciséis libros; el archivo carga y cuenta en Rhino 2101.2.8. Instalado en la instancia el 16 de diciembre de 2026, con respaldo en `dev/respaldos/instancia-antes-cinco-maestrias-20261216` y copia idéntica comprobada. **Local, 16 de diciembre de 2026, un jugador en creativo:** `/mcdev verificar` sin fallos en CAZ 16 de 16, MIN 16, AGR 16, GAS 21 y HER 34. Caza, minería, cosecha y cría con hechos reales (diez por objetivo en las cantidades grandes de MIN y AGR); GAS y HER, solo simulados dentro del juego. KubeJS cargó sin errores ni avisos. Regresión: BRU 26 de 26 sin fallos. A mano, informado por el fundador: comer dos alimentos, encantar en la mesa, romper una mena natural, criar dos vacas y cazar una vaca con arco cuentan; una mena colocada, tras salir y volver a entrar, no cuenta. Calabaza unida a su tallo, Cooking Pot con clic y con Mayús, reparación con clic y con Mayús, adorno y pico de netherita cuentan; la calabaza colocada no. **Fallo hallado y corregido:** adornar una pieza sumaba como fabricarla (HER-I-02, HER-II-02 y HER-IV-01), porque Minecraft lo añade a la estadística. Ahora se descuenta. Las cuatro suites pasan; respaldo en `dev/respaldos/mistral_dev-instancia-antes-adornos-20261216.js`. Repetido en el juego tras la corrección: el adorno funciona con clic y con Mayús, y el registro no anota ninguna pieza como fabricada. Renombrar no cuenta: L24 completo. L25: HER y GAS retuvieron los niveles III y IV; al completar Agricultura II, GAS cobró ambos y la maestría una sola vez. Se corrigió el aviso, que decía «el nivel anterior» cuando faltaba otro libro. Con Minería II, HER cobró los niveles III y IV y la maestría: 280.000 CC y 324 PG exactos. Pendientes: EXP II con CAZ y L26.

## Revisión de la rama base-libros-contratos · 17 de diciembre de 2026

Commit 4e042cb. Sobre el script instalado pasaron node --check y las cuatro suites de dev (probar, probar_resto, probar_base y probar_libros). Los dieciséis libros completaron dieciséis desafíos cada uno en simulación. El generador se ejecutó en una carpeta temporal. Sus 21 archivos de FTB Quests coincidieron con los 21 instalados al normalizar saltos de línea. El último log local disponible era del 13 de diciembre, anterior a la compilación del 17. La evidencia de juego del 15 y 16 corresponde a la registrada por el equipo.

| Prioridad | Pendiente | Criterio de salida |
| --- | --- | --- |
| Ensayo local | Confirmar que la instancia actual carga los 18 capítulos. Completar L25 para CAZ con EXP II. Repetir BRU-II-03 y DIM-IV-02 tras sus correcciones. | Registro posterior a la carga, resultado de la acción personal y un único premio al liberar el requisito. |
| Dos jugadores | L5/L26, activación y progreso personal incluso en el mismo equipo, mina colocada por otro jugador, L20 de jefe cooperativo. | Guardar los resultados de ambos UUID y comprobarlos después de reconectar. |
| Contratos | La matriz tiene 64 plantillas. Cinco tienen implementación DEV total o parcial, cuatro están pendientes o retiradas y 55 de las 60 de diseño vigente figuran sin implementar. Faltan parciales, intervalo de 48 h, resolución de empates y actualización de la participación de CTR-12/15/21. | Resolver reglas abiertas antes de habilitar cada modalidad y comprobarlas en juego. |
| Progresión y economía | Control de capítulos de los libros, saldo disponible, histórico de CC y PG, conciliación de recibos. Revisar reemplazos de dimensiones C4/C6 y recuperación REC. | Acordar calendario y accesos y verificar que reintentos y reinicios conservan importes y desbloqueos. |
| Apertura | Contrastar élites, aperturas, eventos, tienda/licencias, obras y cierre de temporada con F4 y decisiones vigentes. Ensayar dedicado, cliente público limpio, restauración y carga con 15 jugadores. | Evidencia por sistema, distribución privada comprobada y aprobación antes de producción. |

Cazador de Bestias · El fundador confirmó en Minecraft que las recompensas del libro se entregan una sola vez. La secuencia de retención y liberación de Cazador III al completar Exploración II no fue detallada.

## 17 de diciembre de 2026 · Contratos de Fase 5
Se incorporaron 29 controladores a los cinco prototipos. El comando administrativo `/mcdev contratos todos` revisa las 64 fichas. `/mcdev contratos probar` ensaya en memoria los 34 disponibles. Se validaron en Node recibos, parciales, empate, repetición e independencia del NBT del mundo. El chequeo usa aportes sintéticos y un capítulo fijo por plantilla. La comprobación de eventos reales y multijugador sigue abierta. Respaldo previo en `dev/respaldos/contratos-20261217-170227/`.

### Monedero y TAB · 16 de diciembre de 2026

Autorizado por el fundador. Los premios de maestría entran en un saldo por jugador, una sola vez, y el TAB muestra la maestría elegida y los PG (detalle en F5_Libros). Las cuatro suites pasan y el script carga en Rhino 2101.2.8. Instalado, con respaldo en `dev/respaldos/mistral_dev-instancia-antes-monedero-20261216.js`. **Local en el juego: pendiente** (L27).

### Fichas del casino · 18 de diciembre de 2026

Autorizado por el fundador, incluida la configuración de Kirri's Casino. Cuatro fichas de KubeJS, compra con cupo y cobro limitado al capital propio (detalle en F5_Libros). Revisado en el jar del casino: apuesta objetos físicos; solo un administrador con el configurador cambia el material de una mesa. Simulado: las cuatro suites pasan, con cupo, colores, inventario lleno, ganancias que no se cobran y cupo por capítulo; la prueba falla si se quita el límite de cobro o el del 10 %. Rhino 2101.2.8 carga ambos scripts. Instalado con Minecraft cerrado; respaldo en `dev/respaldos/instancia-antes-casino-20261218`. **Local, 18 de diciembre:** la primera compra entregó la ficha sin cobrar. Causa: en Minecraft 1.21 un comando lanzado desde `/mcdev` espera a que este termine, y el recuento no lo veía. Sin cobro no hubo capital, así que no se creó CC. Ahora las fichas se mueven en el inventario sin comandos, y el simulador deja en cola los comandos anidados como el juego: con él, el código anterior falla. Respaldo en `dev/respaldos/mistral_dev-instancia-antes-fichas-directas-20261218.js`. Tras la corrección, el fundador confirmó que la compra funciona, con 1.000 CC de cupo por 19.600 ganados. Después el fundador quitó los cupos: se puede cambiar todo el saldo; cobrar sigue limitado a lo puesto. Respaldo en `dev/respaldos/mistral_dev-instancia-antes-sin-cupo-20261218.js`. Luego liberó también el cobro, de forma provisional hasta definir normas de inflación; el monedero anota lo cambiado y lo cobrado. Respaldo en `dev/respaldos/mistral_dev-instancia-antes-cobro-libre-20261218.js`. Pendientes: resto de L27 y L28.

### Contratos dinámicos y pago al monedero · 18 de diciembre de 2026

Decisión del fundador: integrar los contratos del colaborador y que paguen al monedero. Su archivo (`mistral_dev.js` del escritorio) parte del commit 4e042cb y añade unas 560 líneas. Su carpeta `quests` es la nuestra guardada por el juego: mismos ID y textos, nada que integrar. Respaldo en `dev/respaldos/antes-contratos-20261218`, con su archivo original.

- **Estática.** Sus cambios se repartieron en los módulos y el nuevo `dev/src/28_contratos.js`. Compilado sin el monedero, el resultado es idéntico al suyo. Las 64 fichas se leen ahora de la matriz al compilar y coinciden con las suyas; para eso se copiaron a la matriz sus 26 motivos de bloqueo y se convirtieron a horas los días de las obras.
- **Pago.** Cada publicación nueva marca `wallet`; al guardar, el motor paga al monedero lo que cada recibo aún no pagó y lo anota en el recibo y en el monedero. MAG-I-04 y las publicaciones anteriores siguen simulados.
- **Simulada.** Las cinco suites pasan, también la nueva `probar_contratos`: 34 fichas ensayadas sin fallos y pago único en individual, global, carrera con parcial, obra por hitos y Wither. Falla si se quita el pago, si se paga dos veces, si paga MAG-I-04 o si una obra paga lo acumulado. Se ajustaron dos pruebas a la regla nueva de 48 h entre carreras, y `probar.cjs` ahora guarda cada clave por separado.
- **Rhino 2101.2.8.** Carga y ensaya todas las fichas. **Fallo hallado y corregido** en su código: en el Rhino de KubeJS, `match` con `/g` devuelve solo la primera coincidencia, y `/mcdev contratos probar` marcaba «ERROR de premio» en 33 fichas.
- **Pendiente:** instalar en la instancia, L29 en el juego y ratificación del colaborador.
