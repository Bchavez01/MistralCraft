# F5-D03 · Informe de viabilidad técnica

## Entorno observado el 10 de diciembre de 2026

`../mmc-pack.json` fija Minecraft 1.21.1 y NeoForge 21.1.268. `../instance.cfg` identifica la exportación MistralCraft neo v0.3. ModLauncher consigna Microsoft Java 21.0.3 en `logs/latest.log`. Se contaron 104 JAR de primer nivel en mods. Los números siguientes proceden de los archivos instalados.

| Subsistema | Versiones observadas |
| --- | --- |
| Scripting | KubeJS 2101.7.2-build.381, Rhino 2101.2.8-build.91, ProbeJS 8.0.3 |
| FTB | Quests 2101.1.41, Teams 2101.1.12, Chunks 2101.1.25, Library 2101.1.41, XMod Compat 21.1.15 |
| Industria | Create 6.0.10, Aeronautics bundled 1.3.3, KubeJS Create 2101.3.1-build.18 |
| Mundo y cliente | Oh The Biomes We've Gone 2.6.4, Tectonic 3.0.28, Sodium 0.8.13 |
| Adaptadores candidatos | Ars Nouveau 5.14.0, Iron’s Spells 3.16.4, Exposure 1.9.21, MCA 7.8.0-beta.6, Weather2 2.8.7, SecurityCraft 1.10.2.1 |

El inventario contiene Aether, Undergarden, Ad Astra, Deeper and Darker y Cataclysm. No se identificó un JAR principal de Blue Skies. Verificar registros dimensionales antes de planificar Everbright o Everdawn. El archivo de fuentes NeoForge bajo `.probe/source_jars` corresponde a 21.1.199. Comprobar firmas contra los binarios 21.1.268 ante cualquier discrepancia.

## Auditoría de referencias

**P00 v0.5.** En cada login incrementa el entero individual `mistral_test_connections` y el global `mistral_test_total`. Usa dos escrituras independientes. Es evidencia de persistencia normal, insuficiente para garantizar atomicidad entre almacenes. SHA-256 de referencia `D421993B406D6DE9B1E29EDEB08325AC94C40F236DFDA981D5FAB1E1809E6658`.

**P01 v0.4.** En `mistral_p01_dev` guarda JSON con ID temporal DEV, bioma, vencimiento y ganadores. Cada 20 ticks recorre jugadores conectados. Compara UUID, revalida reloj, cierra a tres y guarda antes de anunciar. El orden de enumeración puede decidir la última plaza. Iniciar otra publicación sustituye el registro anterior. La presencia en el bioma al muestrear basta para ganar, sin inscripción individual ni prueba de llegada. Una excepción al leer JSON se registra y la operación falla. Expiración depende de la siguiente consulta o tick. `start` y `stop` comparten basicCommand con las consultas y carecen de comprobación explícita en el script. El acceso efectivo de un jugador sin OP está pendiente. SHA-256 `70C6A96187D85840B88EFE0DB699B54F23DE379B050C8EC3AED7212C7448113F`.

En `logs/kubejs/server.log`, carga 4/4 a las 19:01:06 y contadores P00 12/17 a las 19:01:18. El reinicio y los resultados funcionales de P00/P01 fueron comunicados por el fundador. Los scripts main de inicio y cliente son ejemplos de carga. El cuarto script de servidor, prueba.js, también registra recetas, una interacción con palo y /testmod con permiso explícito.

## Superficie comprobada estáticamente

La fuente de firmas es `.probe/@side-only/server/events/index.d.ts`. Los tipos se encuentran en `.probe/@package`. El índice general de la wiki describe los contextos de carga y recarga. Las firmas locales resuelven diferencias como afterHurt. [Wiki de eventos](https://kubejs.com/wiki/events) · [Comandos y permisos](https://kubejs.com/wiki/tutorials/chat)

| Prototipo | Evidencia del entorno | Cuestión abierta |
| --- | --- | --- |
| P02 | EntityEvents.afterHurt y death. AfterLivingEntityHurtKubeEvent declara getDamage, getSource y getEntity. La muerte expone víctima y fuente. | Contrastar daño efectivo con vida perdida, sobreimpacto, proyectiles, regeneración y apoyo. |
| P03 | El mismo evento death alimenta el contador. P00 y P01 usan NBT de servidor. | Probar contabilidad individual y cierre con último aporte concurrente. |
| P04 | ServerEvents.commandRegistry y ejemplo de permiso en prueba.js. FTB Chunks instalado. | Confirmar permisos efectivos, conflictos de interés y revocación de permisos de obra. |
| P05 | ItemEvents.crafted declara ItemCraftedKubeEvent con getItem y getEntity. KubeJS Create instalado. | Medir unidades por retirada múltiple y fake players. Averiguar autoría independiente por estación. |
| P06 | Ars api/event declara SpellCastEvent cancelable con spell y context. Iron’s api/events declara SpellOnCastEvent con getSpellId y getCastSource. | Probar suscripción compatible, lado, fase de éxito y deduplicación. Una resolución por objetivo podría multiplicar lanzamientos. |
| Libro | FTBQuestsEvents expone customTask, completed y customReward. Existen datos FTB Quests en los mundos DEV. | Probar dos miembros del mismo equipo y cambio de equipo. |

No se ejecutaron simulaciones, Minecraft ni pruebas multijugador en esta revisión. En cada ensayo futuro conservar versión, mundo de prueba, evento observado, conteos antes/después, registro tras reinicio y veredicto. Los protocolos están en [PLAN.md](../PLAN.md).

## P02 · ensayo reproducible

**Instalación DEV verificada en disco.** El servidor carga [mistral_dev.js](../kubejs/server_scripts/mistral_dev.js). Desde la raíz de desarrollo, `./dev/compilar.ps1` regenera ese archivo desde `dev/src/`. Verificarlo con `node --check kubejs/server_scripts/mistral_dev.js` y `node dev/probar.cjs`. Para el ensayo local, iniciar un mundo desechable con comandos habilitados y revisar `logs/kubejs/server.log` para confirmar la carga sin errores. Excluir `dev/`, documentación interna y scripts de servidor del paquete público.

1. Como operador dentro del juego ejecutar `/mcdev publicar CTR-15`. Anotar el ID devuelto (primera publicación de un mundo nuevo: DEV-C3-1). Un jugador sin OP debe poder consultar y activar, y debe tener denegada la publicación. CTR-02 y CTR-42 deben rechazarse incluso para OP.
2. Cada participante ejecuta `/mcdev activar DEV-C3-1`. Consultar con `/mcdev estado DEV-C3-1`. Sustituir el ID cuando corresponda. Organizar un combate controlado con un Wither ya vulnerable y registrar vida y posición. Usar daño directo y proyectiles. Reservar un caso sin activación y otro fuera del radio. Repetir con activación después del primer golpe.
3. En el instante de muerte, el ensayo usa daño efectivo acumulado de al menos 15% de vida máxima y radio inclusivo de 64 bloques en la misma dimensión. Son criterios provisionales de F4-D04. Comparar golpe final excesivo, mitigación, daño ambiental, dos colaboradores elegibles y apoyo sin daño. Esperar un solo recibo de 15.000 CC y 10 PG simulados por jugador elegible durante toda la publicación. Verificar que un segundo Wither no vuelve a acreditar al mismo jugador.
4. Guardar y cerrar, reabrir y consultar el mismo ID. Probar también reinicio a mitad del combate. Pasadas las 24 horas, el siguiente comando debe detectar vencimiento. Una publicación posterior conserva el recibo anterior y rechaza otra finalización por el mismo jugador en C3. Cambiar el reloj del sistema afectaría a todos los procesos: usar la simulación incluida para adelantar el tiempo.
5. Conservar log de carga, hora, ID, participantes, daño y distancia observados, resultado antes y después de reiniciar. Si un mod cancela la muerte, revive la entidad o cambia el orden de eventos, contrastar el recibo con la muerte efectiva y mantener bloqueada la regla hasta resolver cualquier divergencia.

**Evidencia estática.** javap del JAR KubeJS instalado confirma que beforeHurt usa LivingDamageEvent.Pre, afterHurt expone Post.getNewDamage() y DamageSourceMixin obtiene al jugador desde la entidad causante. El adaptador limita la cantidad al descenso de vida observado entre los dos eventos. La deduplicación de muerte usa el UUID de la víctima dentro de cada publicación.

**Evidencia simulada.** La prueba ejecutó el archivo distribuible con callbacks de servidor simulados. Pasaron el límite exacto del 15%, radio de 64 frente a 65, dimensión diferente, golpe final excesivo, dos colaboradores, repetición de callbacks, recarga, consulta histórica, expiración, veto y bloqueo de repetición en C3. Los avisos de muerte dependen de recibir el evento definitivo. El soporte sin daño, las fuentes indirectas sin jugador identificable y la equivalencia entre reinicio limpio y caída durante el guardado siguen pendientes. No se inició Minecraft ni se ejecutó una sesión multijugador en esta implementación.

## P02 · resultado local del fundador

El fundador confirmó que P02 (CTR-15, Wither) funcionó en el servidor integrado de MistralCraft DEV. El registro de KubeJS muestra la carga de mistral_dev.js y de 5/5 scripts de servidor con cero errores y cero advertencias. La confirmación cubre el ensayo local en conjunto. La atribución entre jugadores reales sigue pendiente.

## P03–P06 · evidencia de implementación

| Ensayo | Verificación simulada | Pendiente en el juego |
| --- | --- | --- |
| P03 · CTR-12 | Meta de 200 víctimas únicas, techo de 40 por UUID, mínimo de 10 para cobrar, expiración y límite de dos publicaciones. | Atribución de proyectiles, últimas bajas simultáneas y reconexión. |
| P04 · CTR-52 | Solicitud, adhesión, independencia del inspector, hitos, reparto, abandono y recepción con umbral de 80. | Inspección humana, permisos efectivos y conservación de recibos después del reinicio. |
| P05 · CTR-21 | Evento personal de create:cogwheel, rechazo del jugador artificial, recarga y recibo único a 64. | Cantidades con Mayús y comportamiento de las estaciones de Create. |
| P06 · MAG-I-04 | Dos rutas, tres variantes, exclusión de fuente COMMAND, múltiples impactos Ars y un solo recibo. | Cancelación, utilidad, proyectiles demorados y recasts de los mods. |

El bytecode local de Ars sitúa SpellCastEvent antes del resultado. El adaptador marca el contexto y cuenta una resolución posterior por lanzamiento. Iron’s Spells expone SpellOnCastEvent y su fuente. El prototipo usa suscripciones nativas en el script de servidor. Se comprobó la compilación con Rhino instalado y se ejercitaron las transiciones con almacenamiento simulado. [Prueba en MistralCraft DEV](F5_Chequeos_P00-P06.md)

## Cobertura de contratos DEV · 17 de diciembre de 2026
Los 34 controladores disponibles superaron la simulación de su recibo. El compilador incorpora 64 fichas desde la matriz. Las 26 plantillas pendientes exponen el motivo por ID y las cuatro inactivas conservan su veto. Se inspeccionaron las recetas de alarma y cinco platos convencionales, y las firmas de FrameAddedEvent, Frame y CameraHolder en Exposure instalado. Falta verificar en el juego la entrega del evento, su autoría y su bioma. CTR-37 interpreta provisionalmente «muros piedra labrada» como minecraft:cobblestone_wall en DEV. Verificar la identificación durante la prueba.
