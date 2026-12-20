# Plan de Fase 5 · sesión 5.5

**Decisión aprobada.** El fundador autorizó el desarrollo del motor mínimo privado y el ensayo P02 sobre CTR-15 (Wither). Esta elección permite medir cooperación y atribución con una entidad disponible. La carrera de CTR-13 puede reutilizar el adaptador cuando estén resueltos cupos y desempates. La aprobación técnica del prototipo y la habilitación de un contrato para temporada son decisiones distintas.

## Secuencia y criterios de salida

1. **Línea base documental.** Conservar las referencias P00/P01. La [matriz](docs/F5_Matriz_Contratos.md) contiene 64 fichas, incluidos los dos vetos. La [auditoría](docs/F5-D03_Informe_Viabilidad.md) identifica versiones, evidencias y límites.
2. **Motor mínimo tras aprobación.** Crear en entorno privado catálogo de prueba, publicación versionada, activación individual, validación de eventos, registro persistente, consulta y recibo simulado. Seguir la [arquitectura](docs/F5-D05_Arquitectura.md). Simular doble evento, doble cierre, publicación expirada, dos publicaciones de una plantilla, cambio de capítulo y reanudación con usuario desconectado. Aceptar si los duplicados conservan el primer resultado, los recibos reconstruyen los totales y las fichas vetadas se rechazan.
3. **P02 primero.** Probar la relación entre daño, muerte y cada colaborador. Pasar después a P03 para reutilizar el adaptador de bajas. Completar P04–P06 por separado y documentar qué fichas son viables con cada mecanismo.
4. **Integración local y multijugador.** Para P01, en copia DEV usar /mistralp01 biome, /mistralp01 start current 5, /mistralp01 status y /mistralp01 stop. Probar con OP y jugador ordinario, con cuatro jugadores, con llegadas separadas y simultáneas y con reinicio. Esperar tres máximos iguales en llegadas separadas. Documentar empates para decisión. Probar FTB con dos integrantes del mismo equipo: solo quien realizó y activó la acción obtiene el recibo. Repetir tras cambio de equipo y reconexión.
5. **Fases siguientes.** F6 parametriza únicamente fichas habilitadas tras aceptación. F7 prueba cliente público limpio, dedicado de ensayo, restauración y rendimiento con objetivo de 15 simultáneos. Registrar tiempo de tick, número de eventos procesados, tamaño del estado y tiempo de guardado. F8 requiere aceptación antes de apertura. Producción Google Cloud queda fuera de esta sesión.

## Instalación y comandos previstos

P02–P06 están instalados en `kubejs/server_scripts/mistral_dev.js`. Respaldar el mundo de pruebas antes de ensayar. Tras recargar, comprobar la carga en `logs/kubejs/server.log`. La guía contiene los comandos vigentes, las actas de obra y los resultados esperados para cada prueba. [Lista de chequeos P00–P06](docs/F5_Chequeos_P00-P06.md)

| Ensayo e instalación en la copia | Comandos de ensayo y acción | Criterios de aceptación y limitaciones |
| --- | --- | --- |
| P02 · combate y fuente de daño | /mcdev publicar CTR-15. Activar, combatir al Wither con dos jugadores, incluir daño directo y proyectil. Ensayar muerte ambiental y repetición de la misma evidencia tras reinicio. | Correlacionar UUID de víctima, atacante y colaboradores. Contrastar con daño efectivo y radio. Aplicar 15% de vida máxima y 64 bloques solo como hipótesis provisional de F4-D04. El apoyo sin criterio queda pendiente. Una acreditación por jugador elegible. |
| P03 · combate y agregado global | /mcdev publicar CTR-12. Contar zombis comunes tras activación, probar aportes de 9, 10, 40 y más de 40, último aporte simultáneo, desconexión y expiración antes de 200. | A meta de 200, 200 CC por baja y 1 PG por 10, mínimo 10 y máximo 40 por jugador según ficha, hasta 8.000 CC/4 PG. Registrar total y aportes individuales. Sin liquidación por meta incompleta. Ensayar el último aporte y reintento tras reinicio. Requiere suficientes participantes para alcanzar la meta con topes. |
| P04 · obra y actas | /mcdev publicar CTR-52, /mcdev postular <publicación> <acta JSON>, /mcdev adjudicar <publicación> <acta JSON>, /mcdev inspeccionar <publicación> <acta JSON>. Registrar propuesta cooperativa, presupuesto, reparto y decisión. Repetir la aceptación y simular abandono. | Aplicar rúbricas de F4-D04 §§4, recepción mínima 80/100 y obligatorios. Aceptar hitos 20/35/30/15% de 65.000 CC, reserva separada 20.000, 16 PG al finalizar. Preservar pagos aceptados, repartir una sola vez y revocar permisos temporales. La calidad funcional exige inspección humana. |
| P05 · fabricación y estaciones | /mcdev publicar CTR-21. Fabricar 64 engranajes pequeños personalmente, probar retirada simple y múltiple. Comparar con compra, préstamo, recogida, cofre y máquina Create. Repetir controles con addons instalados si intervienen en la receta. | Solo la fabricación atribuible suma las unidades reales de salida. Registrar receta, actor, estación y cantidad disponibles. Si máquinas o recetas reversibles no permiten identificar autoría o reciclaje, bloquear esas variantes. |
| P06 · adaptadores mágicos A y B | /mcdev ensayo MAG-I-04. En sesiones separadas, lanzar 20 hechizos del grimorio Ars con tres combinaciones y 20 de Iron’s con tres hechizos. Introducir cancelaciones y múltiples impactos. Consultar el registro individual de cada ruta. | Una ruta completa basta. Un lanzamiento válido cuenta una vez y cada ruta acredita igual. Identificar jugador, origen, combinación o hechizo y fase efectiva. MAG-I-04 de F4-D03 sirve como caso de ensayo. CTR-44 exige un ritual de cosecha real y tiene su propio criterio. |

En cada prueba comparar estado antes, después y tras reinicio, registrar el rechazo de acciones ajenas o anteriores a activación y comprobar saldo real intacto. Distinguir simulación de eventos, ejecución local integrada y multijugador con usuarios reales. Para P02 y P03 ensayar duplicación sobre datos de prueba sin volver a matar otra entidad, que constituiría un hecho distinto.

## Dependencias y decisiones abiertas

Bloquean la publicación afectada los puntos intermedios de CTR-01/08, el desempate de carreras, la atribución cooperativa y la equivalencia mágica. Verificar origen de materiales, recetas reversibles, autoría de máquinas, aperturas, protección de obra y capacidad de restaurar el diario. Mantener los máximos oficiales y someter cualquier respaldo o cambio de premio a ratificación. La prueba de permisos y datos compartidos de FTB precede a la integración pública. El [registro de avances](PROGRESS.md) distingue lo ejecutado de los ensayos previstos.

## Seguimiento de la aprobación

Motor mínimo y P02 disponibles para ensayo. El paquete privado, comandos vigentes, instalación y criterios de aceptación están en [el informe de P02](docs/F5-D03_Informe_Viabilidad.md#p02--ensayo-reproducible). El fundador confirmó el ensayo local en MistralCraft DEV. Queda comprobar la atribución cooperativa en multijugador antes de habilitar CTR-15 para la temporada. El capítulo C3 es fijo para esta prueba.

## Base de contratos y libros · 14 de diciembre de 2026

**Decisión de participación.** En las carreras y contratos que publica un administrador, los jugadores participan automáticamente. Cuenta solo lo ocurrido después de publicar. Se aplica por ahora a CTR-01. Los contratos CTR-12, CTR-15 y CTR-21 conservan `/mcdev activar` hasta adaptarlos. Los libros se activan por jugador y las obras mantienen la postulación.

**Siguiente paso.** Ensayar en Minecraft los bloques B y L de la [lista de chequeos](docs/F5_Chequeos_P00-P06.md). Los libros de Exploración, Lucha, Construcción e Ingeniería ya tienen sus cuatro niveles programados, detallados en [F5_Libros](docs/F5_Libros.md). Los siete libros con mods (Magia y Alquimia, Señor de la Brujería, Cazador de Reliquias, Maestro de la Seguridad, Señor de la Noche, Cazador de Jefes Dimensionales y Vida, Sociedad y Familia) quedaron programados según el *Libro de Maestrías v0.2*; falta ensayarlos en el juego. Cazatormentas queda fuera sin Weather2. El 15 de diciembre se sumaron cinco oficios del documento v0.4 (Cazador de Bestias, Maestro Minero, Agricultura y Ganadería, Maestro de la Gastronomía y Maestro Herrero): 80 desafíos, 1.360.000 CC y 1.600 PG, detallados en [F5_Matriz_Maestrias](docs/F5_Matriz_Maestrias.md). Falta ensayarlos en el juego. Luego, saldo de CC, histórico y PG simulados.

**Decisiones abiertas**
- Desempate cuando llegan más jugadores que plazas en la misma comprobación. El motor retiene el caso.
- Puntos intermedios de CTR-01 pendientes. El motor DEV bloquea otra carrera durante 48 h desde la última publicación, incluso entre plantillas diferentes (contratos del colaborador).
- Biomas de Oh The Biomes We've Gone: el libro acepta solo las variantes vanilla de cada bioma.
- Contenido de los capítulos 4 y 6 tras retirar Everbright y Everdawn.
- Uso de los contratos REC del capítulo 4, creados para costear la licencia de Everbright.
- Textos de 96 de los 176 desafíos vigentes. El fundador recuperó los 28 que faltaban de Lucha y Construcción el 14 de diciembre.
- Ratificar los reemplazos de Ice and Fire en Lucha: LCH-III-04 acepta un Kobolediator o un Aptrgangr y LCH-IV-02 pide a Ignis, los tres de Cataclysm. Falta el segundo fundador.
- Interpretaciones de los libros por ratificar, en F5_Libros.
- Capítulo de los cinco oficios: el documento v0.4 propone el 1, pero los libros no tienen control de capítulo y varios desafíos altos exigen el Nether u otras dimensiones.

## Contratos dinámicos y monedero · 18 de diciembre de 2026

**Decisión del fundador.** Integrar los contratos dinámicos del colaborador y pagar sus recibos al monedero, como los premios de maestría. Las fichas salen de la matriz al compilar. Detalle en [F5_Matriz_Contratos](docs/F5_Matriz_Contratos.md). Falta que el colaborador ratifique la integración y que se ensaye en Minecraft (L29).

**Mods retirados · decisión del 14 de diciembre de 2026.** Comunicada en la sesión de desarrollo. Falta registrar la ratificación de ambos fundadores. Los PDF de F4 conservan el diseño anterior.

- **Blue Skies.** Salen Everbright, su licencia de 50.000 CC, Everdawn y su apertura global.
- **Weather2.** Salen la rama Cazatormentas, su élite Dominador de la Tempestad, CTR-62 y CTR-63. Quedaban 11 ramas, 176 desafíos, 13 élites y 60 contratos publicables. Con los cinco oficios: 16 ramas y 256 desafíos.
- **Economía.** Ramas ordinarias: 3.320.000 CC y 3.534 PG, tras restar 280.000 CC y 318 PG. Con los oficios: 4.680.000 CC y 5.134 PG. Élites: 215.000 CC y 66 PG, tras restar 20.000 CC y 6 PG.

Validar los 34 controladores DEV por familias en MistralCraft DEV. Priorizar los 26 contratos restantes según los bloqueos de su ficha. CTR-02, CTR-42, CTR-62 y CTR-63 se mantienen inactivos. La matriz alimenta el catálogo al compilar con dev/compilar.ps1.
