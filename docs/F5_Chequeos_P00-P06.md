# Chequeos de la sesión 5.5 · MistralCraft DEV

**Orden sugerido para una persona:** carga, P05, P06 y primeras bajas de P03. Reservar el cierre de P03 y la inspección de P04 para una sesión con más jugadores. Marcar una casilla solo después de observar su resultado en Minecraft.

## Preparación y registro de errores

- [ ] Conservar una copia del mundo antes del ensayo. Entrar en MistralCraft DEV con permisos de operador y ejecutar `/reload` o cerrar y volver a abrir el mundo. En `logs/kubejs/server.log` comprobar que cargó `mistral_dev.js` y buscar errores, incluido `[Mistral P06]`.
- [ ] En cada publicación usar el ID que devuelve el chat. Los ejemplos siguientes corresponden a la primera publicación de cada plantilla. Los ensayos C1 usan estado separado del Wither C3 y pueden coexistir. Un segundo intento de publicar una plantilla activa muestra su ID.
- [ ] Como jugador sin OP, comprobar que se rechaza publicar, adjudicar, inspeccionar y registrar abandono. Activar y consultar progreso personal debe estar permitido.
- Si algo falla, anotar **código de la casilla, comando o acción, ID de publicación, resultado esperado y observado**, y copiar las líneas cercanas del registro. Conservar el estado para poder reproducir el problema.

## P00, P01 y P02 · regresión

- [ ] **R00.** Anotar los dos contadores P00 al entrar. Salir y volver a entrar. Ambos deben conservar el valor anterior e incrementarse por la conexión.
- [ ] **R01.** Ejecutar `/mistralp01 biome` y `/mistralp01 status`. Comprobar que siguen respondiendo y que la consulta de P02 con su ID anterior conserva el resultado del Wither.
- [ ] **R02, multijugador.** Con dos participantes elegibles activados, contrastar daño efectivo, distancia al morir y un único recibo simulado de 15.000 CC y 10 PG por persona. El fundador ya confirmó el funcionamiento individual de P02. La carrera P01 con cuatro jugadores y su permiso administrativo siguen pendientes.

## P05 · fabricación personal · CTR-21

- [x] **F1.** Como OP, `/mcdev publicar CTR-21`. Cada participante ejecuta `/mcdev activar DEV-CTR-21-1`. Consultar `/mcdev estado DEV-CTR-21-1`: debe indicar 0/64.
- [x] **F2a.** Retirar un engranaje del cofre mantuvo el contador en 0/64 según la prueba local del fundador.
- [ ] **F2b.** Recibir engranajes de otro jugador o retirarlos de la salida de un deployer. El contador debe seguir en 0. El ensayo acepta el evento de fabricación de un jugador real para `create:cogwheel`. El mod incluye una receta manual con eje y tablón y otra de deploying.
- [x] **F3a.** La fabricación manual de un engranaje llevó el contador a 1/64 en la prueba local del fundador.
- [ ] **F3b.** Fabricar un lote con Mayús y comparar las unidades realmente fabricadas con el incremento. Si difieren, registrar ambos valores antes de continuar.
- [ ] **F4.** Alcanzar 64 en las 2 h de la publicación. Esperado 4.000 CC y 3 PG simulados. Fabricar más y reabrir el mundo: el mismo recibo permanece. Otro integrante del equipo conserva su propio contador. Otras estaciones y recetas reversibles requieren validación específica.

## P06 · rutas mágicas · MAG-I-04

- [ ] **M1.** `/mcdev ensayo MAG-I-04`, luego `/mcdev activar DEV-MAG-I-04-1`. Consultar con `/mcdev estado DEV-MAG-I-04-1`. Se muestran cantidad de lanzamientos y combinaciones/hechizos distintos por ruta. Es un ensayo de maestría de F4-D03, independiente de CTR-44.
- [ ] **M2, Ars Nouveau.** Desde un grimorio de supervivencia probar un lanzamiento sin maná, uno exitoso sobre un objetivo y uno con varios impactos. Esperar incrementos de 0, 1 y 1. El adaptador vincula el lanzamiento a una resolución posterior mediante una marca del contexto. Probar también proyectil demorado y hechizo de utilidad. Registrar hechizos legítimos que no emitan una resolución correlacionable.
- [ ] **M3, Iron’s Spells.** Usar hechizos reales del libro y comprobar el contador después de cada lanzamiento. Interrumpir uno y probar un lanzamiento por comando: ambos deben aportar 0. Se observan fuentes personales de libro, pergamino y espada. Validar hechizos continuos y recasts por separado.
- [ ] **M4.** En una sola ruta, 20 lanzamientos con solo dos variantes mantienen el recibo pendiente. Un tercer hechizo o combinación distintos completa el objetivo una vez alcanzado el mínimo de 20. Esperado por cualquiera de las dos rutas: 4.560 CC y 5 PG simulados una sola vez. En Ars la identidad se obtiene de los glifos ordenados. Cambiar nombre o color del hechizo debe conservar la misma combinación. Usar un segundo participante para validar la otra ruta de principio a fin. Los conteos de ambas rutas se mantienen independientes.

## P03 · combate global · CTR-12

- [ ] **G1.** `/mcdev publicar CTR-12`; antes de activar, derrotar un zombi común. Ejecutar `/mcdev activar DEV-CTR-12-1` y `/mcdev estado DEV-CTR-12-1`. Esperado 0 aportes propios. Derrotar uno personalmente y consultar de nuevo: 1 baja individual y 1 global.
- [ ] **G2.** Probar ahogado, husk y muerte ambiental sin jugador causante. Deben sumar 0. Comparar una baja directa y una con flecha disparada por el jugador. El adaptador exige `minecraft:zombie` y fuente atribuible a jugador real.
- [ ] **G3.** Con 9 o 10 bajas todavía no hay liquidación antes de la meta. Al pasar de 40, el contador del jugador permanece en 40 y la baja adicional tampoco incrementa el global. Salir y reingresar conserva ambos conteos.
- [ ] **G4, multijugador.** Cinco participantes a 40 permiten llegar a 200. Al alcanzar la meta, el estado pasa a completed y cada uno recibe 8.000 CC y 4 PG simulados. Para verificar el mínimo pueden distribuir 200 bajas entre seis como 40/40/40/40/31/9: al de 31 le corresponden 6.200 CC y 3 PG y al de 9 ningún recibo. Revisar al reconectar un participante ausente durante el cierre.
- [ ] **G5.** Verificar en la segunda publicación que al expirar tras 24 h sin meta se conservan aportes y no se liquida. Máximo dos publicaciones de CTR-12 en el capítulo de prueba. La simulación automatizada permite repetir estos casos sin esperar ni consumir publicaciones del mundo.

## P04 · obra municipal · CTR-52

Usar un responsable y un operador independiente para evaluar. Cada comando de acta recibe un objeto JSON con comillas dobles. Sustituir el ID y los UUID de ejemplo por los que muestre el servidor.

- [ ] **O1.** El operador publica con `/mcdev publicar CTR-52`. El constructor ejecuta `/mcdev activar DEV-CTR-52-1` y `/mcdev postular DEV-CTR-52-1 {"nota":"Propuesta y ubicación de la municipalidad"}`. El chat devuelve su UUID de solicitud. Consultar las solicitudes con `/mcdev estado DEV-CTR-52-1`.
- [ ] **O2.** Para una obra cooperativa, cada colaborador activa y firma `/mcdev adherir DEV-CTR-52-1 {"solicitud":"UUID_RESPONSABLE"}` antes de la adjudicación. Un inspector integrante de la propuesta debe ser rechazado, aunque sea OP.
- [ ] **O3.** El operador independiente registra la evaluación con `/mcdev adjudicar DEV-CTR-52-1 {"solicitud":"UUID_RESPONSABLE","puntos":[30,25,20,15,10],"nota":"Fundamento de la evaluación"}`. Los valores de ejemplo son máximos. Puntuar requisitos, diseño, viabilidad, recursos e integración según la propuesta recibida. Esperado una adjudicación persistente.
- [ ] **O4.** Inspeccionar en orden preparación, estructura, funcionalidad y recepción. Para la obra individual, ejemplo de preparación: `/mcdev inspeccionar DEV-CTR-52-1 {"hito":1,"obligatorios":true,"nota":"Preparación verificada"}`. Repetir con hitos 2 y 3 y sus actas reales. Para cooperación añadir, por ejemplo, `"reparto":{"UUID_A":[10000,0],"UUID_B":[3000,0]}` en el hito 1. Comprobar que un importe incorrecto, un beneficiario ajeno, un hito omitido o el reintento de un hito pagado deja intacto el acumulado.
- [ ] **O5.** Recepción individual de ejemplo: `/mcdev inspeccionar DEV-CTR-52-1 {"hito":4,"obligatorios":true,"puntos":[40,20,15,15,10],"nota":"Recepción documentada"}`. Evaluar funcionalidad, terminaciones, integración, accesibilidad/iluminación y protecciones/entrega. Con 79 puntos o un obligatorio incumplido debe rechazarse. Con al menos 80 y todos los obligatorios, aceptar. Para la municipalidad comprobar recepción, consejo, tablón, panel de capítulos/dimensiones, oficina, señalización, iluminación y cubierta.
- [ ] **O6.** Comparar recibos antes y después de reiniciar. Los cuatro hitos suman 13.000 + 22.750 + 19.500 + 9.750 CC. Solo el final distribuye los 16 PG. Son totales colectivos simulados. La reserva de materiales de 20.000 CC queda separada. El prototipo registra el acta humana. La inspección física y los permisos temporales de FTB Chunks se comprueban aparte.
- [ ] **O7, variante durante la obra.** Antes de la recepción y dentro del plazo de 5 días, el inspector puede registrar `/mcdev abandono DEV-CTR-52-1 {"nota":"Motivo y trabajo pendiente"}`. Abrir nueva postulación por el resto dentro de la misma publicación. Los importes aceptados permanecen atribuidos a sus beneficiarios y el siguiente hito conserva su número. Tras expirar una obra adjudicada, la republicación queda retenida para revisión administrativa.

## Evidencia inicial

| Prueba | Estado al instalar P03–P06 |
| --- | --- |
| P00 / P01 / P02 en Minecraft | Validación local histórica del fundador. Regresión de la nueva compilación pendiente en el juego. |
| Sintaxis y comandos en Rhino instalado | Compilación del archivo activo y ejecución de publicar, activar y postular con servidor simulado. |
| P02 y P03–P06 en Node | Pasaron las dos suites sobre el archivo instalable con almacenamiento, eventos y comandos simulados. |
| P03–P06 en Minecraft y multijugador | Pendientes. Registrar aquí cada resultado con su código de casilla. |

## Base nueva · carrera de bioma y libro de Exploración

Preparación: copiar el mundo, ejecutar `./dev/compilar.ps1`, instalar `mistral_dev.js` y buscar errores `[Mistral` en `logs/kubejs/server.log`. Todos los premios son simulados.

- [ ] **B1.** Como OP, `/mcdev bioma aqui 10` dentro de un bioma. Permanecer dentro no da premio. Salir, esperar un segundo y volver a entrar: 6.000 CC y 5 PG una sola vez.
- [ ] **B2.** `/mcdev bioma cherry_grove 10` publica. `/mcdev bioma no_existe` se rechaza. Los biomas de mods se escriben con su prefijo, por ejemplo `mod:bioma`.
- [ ] **B3.** Un jugador sin OP no puede usar `bioma` ni `cancelar`. Sí puede ganar sin inscribirse y consultar `/mcdev estado DEV-CTR-01-1`.
- [ ] **B4.** Cerrar y abrir el mundo durante la carrera: conserva ganadores y tiempo. Comprobar `/mcdev cancelar DEV-CTR-01-1` y el aviso al vencer.
- [ ] **B5, multijugador.** Tres llegadas separadas cierran el contrato y el cuarto jugador no cobra.
- [ ] **L1.** `/mcdev libro EXP` activa el libro y, repetido, muestra el progreso. Lo visitado antes de activarlo no cuenta.
- [ ] **L2.** Visitar llanura, bosque y río: aviso con 2.550 CC y 3 PG. Permanecer al menos un segundo en cada bioma.
- [ ] **L3.** Entrar en un edificio o camino de una aldea natural: 1/2. Volver a la misma mantiene 1/2. Una segunda aldea completa el desafío.
- [ ] **L4.** Completar los cuatro desafíos: total 15.000 CC y 21 PG, y anuncio global. Reabrir el mundo conserva el resultado.
- [ ] **L6, FTB Quests.** Copiar `config/ftbquests/quests/`, abrir el mundo y el libro desde el botón del inventario. Marcar "Activa tu libro" activa el motor. Visitar una llanura marca solo esa tarea. Las tareas de bioma y aldea no se completan con un clic.
- [ ] **L7, FTB Quests.** Un jugador que activó el libro con `/mcdev libro EXP` ve la casilla marcada y su avance en menos de 5 segundos.
- [ ] **L8, multijugador.** Dos integrantes de un mismo equipo: registrar qué marcas comparten y confirmar premios separados.
- [ ] **L9, niveles II–IV.** Probar cada bioma y lugar por separado y confirmar su línea `[Mistral Libros]` en `logs/kubejs/server.log`: portal en ruinas, naufragio, pirámide, ciudad antigua, monumento y stronghold.
- [ ] **L13, recorrido.** En un mundo desechable, `/mcdev verificar EXP` en creativo. Registrar el resumen final y cada `[FALLO]`.
- [ ] **L14, libros.** Igual con `LCH`, `CON` e `ING`. Ninguno debe terminar con desafíos pendientes.
- [ ] **L15, a mano.** Fabricar en la mesa de trabajo y en el cortapiedras, con clic y con Mayús + clic. Instalar un sofá. Poner en marcha una rueda hidráulica. Confirmar que el libro los cuenta.
- [ ] **L16.** Las tareas con cantidad muestran su avance, por ejemplo 12/32.
- [ ] **L10.** Completar un desafío de un nivel bloqueado: aviso de premio pendiente y 0 CC adicionales. Al completar el nivel anterior, el premio llega una sola vez.
- [ ] **L11.** Volver a la misma pirámide mantiene 1/2. Una segunda completa el desafío.
- [ ] **L12.** Completar los 16 desafíos: 230.000 CC y 318 PG, y anuncio de maestría completa.
- [ ] **L5, multijugador.** Dos jugadores con el libro activo llevan progresos independientes.
- [x] **L17, libros con mods.** (15 de diciembre de 2026, local: sin fallos; detalle en PROGRESS.) En un mundo desechable, `/mcdev verificar` con MAG, BRU, REL, SEG, NOC, DIM y VID, y con `B` en MAG, NOC y VID. Registrar el resumen y cada `[FALLO]`. MAG-IV-03 B debe salir como pendiente.
- [x] **L18, a mano.** (15 de diciembre de 2026, local: todo cuenta tras corregir reforzador y aldeanos; detalle en PROGRESS.) Sacar una poción del soporte, lanzar un hechizo de Ars y uno de Iron's, cosechar belladona madura, abrir un cofre de tesoro enterrado, reforzar piedra con el reforzador y hablar con un aldeano de MCA. Cada uno avanza su contador.
- [x] **L19, requisitos.** (15 de diciembre de 2026, local: probado con DIM III y Lucha III en lugar de MAG IV y EXP III.) Completar MAG nivel IV sin EXP III: el premio queda retenido y la tarea «Requiere…» sin marcar. Al terminar EXP III llega una sola vez.
- [x] **L21, ruta única.** (15 de diciembre de 2026, local: NOC B 18 de 18 y rechazo de la A en NOC y MAG; MAG fijada desde un libro ya empezado.) Reiniciar y activar NOC; `/mcdev verificar NOC B`. Aparece una sola vez «quedas en la ruta B (cazador)», el estado solo muestra objetivos B y el nivel III pide Lucha II. `/mcdev verificar NOC A` se rechaza. Igual con MAG.
- [x] **L22, un capítulo por ruta.** (15 de diciembre de 2026, local: Ars Nouveau 33 de 33, Iron's Spells 31 de 31, Vampiro 20 de 20 y Cazador 18 de 18; el descartado, en gris.) Con Minecraft cerrado, instalar el script y los capítulos. En el juego, `/mcdev reiniciar NOC`. Marcar «Elige tu ruta» y activar Cazador: el capítulo Vampiro queda en gris y no se puede activar. `/mcdev verificar NOC` completa solo el capítulo Cazador. Reiniciar desbloquea ambos. Igual con MAG.
- [x] **L23, oficios.** Con Minecraft cerrado, instalar el script y los capítulos. En un mundo desechable, en creativo y con la mano vacía, `/mcdev verificar` con CAZ, MIN, AGR, GAS y HER. Registrar el resumen y cada `[FALLO]`. Repetir uno anterior, por ejemplo BRU, como regresión. (16 de diciembre de 2026, local: los cinco sin fallos; BRU, 26 de 26.)
- [x] **L24, oficios a mano.** En supervivencia: comer dos alimentos distintos; encantar en la mesa; reparar un pico en el yunque y renombrar otro; aplicar un adorno; subir una pieza a netherita con Mayús + clic; sacar un guiso de la Cooking Pot con clic y con Mayús; romper una mena natural; colocar una mena, salir del mundo, volver y romperla; criar dos vacas; romper una calabaza unida a su tallo y otra colocada; cazar una vaca con arco. Cuenta todo salvo renombrar, la mena colocada y la calabaza colocada. (16 de diciembre de 2026, local: cuentan comer, encantar, mena natural, cría y caza con arco. La mena colocada no cuenta tras salir y volver. Calabazas, Cooking Pot, reparación, adorno y netherita, correctos. El adorno, repetido tras la corrección, ya no suma como pieza fabricada. Renombrar no cuenta.)
- [ ] **L25, requisitos de los oficios.** Cazador III pide Exploración II, Gastronomía III pide Agricultura II y Herrero III pide Minería II. El premio llega una sola vez al cumplirlo. (16 de diciembre de 2026, local: GAS con AGR II, correcto. HER con MIN II, correcto. CAZ: el fundador confirmó el pago único. Queda documentar la retención y liberación con EXP II.)
- [ ] **L26, multijugador.** Un jugador coloca una mena y otro la rompe: no cuenta para ninguno. Dos jugadores con el mismo libro llevan progresos independientes.
- [ ] **L20, multijugador.** Dos jugadores dañan al Slider y uno lo remata: DIM cuenta para los dos.

## Chequeo de los 64 contratos · 17 de diciembre de 2026
Cerrar y volver a abrir MistralCraft DEV para cargar el script de servidor. Con permisos de operador:
- [ ] Ejecutar `/mcdev contratos todos`. Debe agrupar 34 disponibles, 26 pendientes y 4 inactivos.
- [ ] Ejecutar `/mcdev contratos probar`. Debe mostrar 34 aprobados, 30 sin ensayo y 0 fallos. Utiliza datos temporales y eventos sintéticos.
- [ ] Consultar `/mcdev contratos CTR-11`, publicar con `/mcdev publicar CTR-11` y copiar el ID devuelto. Derrotar 24 esqueletos comunes personalmente y consultar `/mcdev estado <ID>`. Debe mostrar 24/25. El siguiente esqueleto liquida una vez 4.000 CC y 3 PG en el monedero (desde el 18 de diciembre).
- [ ] Probar después CTR-33: fabricar 16 faroles, 16 macetas y 8 marcos. Verificar que recogerlos de un cofre no da progreso y que Mayús + clic cuenta la cantidad correcta.
- [ ] En CTR-53, sacar una foto original en cerezos, desierto, taiga nevada y jungla. Reutilizar una foto o disparar dos veces en el mismo bioma debe dejar pendiente el resto. Premio 8.000 CC y 5 PG.
- [ ] En CTR-10, repartir los 15 descubrimientos entre al menos cinco jugadores. Un bioma repetido por el mismo UUID no cuenta. CTR-50 se anuncia con `/mcdev consejo aqui` y CTR-07 con `/mcdev frontera aqui`. Salir y volver a entrar si ya se estaba en el destino al publicar.
- [ ] En las carreras, probar el parcial al vencer, el empate por la última plaza y la separación de 48 h desde la última publicación. En obras, validar los requisitos funcionales de la ficha y las actas con un inspector independiente.
- [ ] Cerrar y reabrir el mundo con progreso parcial. Verificar el mismo ID y los mismos contadores con `/mcdev estado <ID>`.

- [ ] **L27, monedero y TAB.** Reiniciar y activar HER. Fabricar un yunque: `/mcdev saldo` muestra 3.360 CC y 3 PG. `/mcdev titulo HER` y TAB: `Nombre [HER-0] 3 PG`. Reiniciar y repetir: el saldo no cambia. Tras salir y volver a entrar, el TAB y el saldo se conservan.

- [ ] **L28, fichas del casino.** Con saldo de un libro completo: `/mcdev fichas 15000` entrega 1 roja y 1 azul y descuenta 15.000; pedir más que el saldo se rechaza. En una ruleta, apostar fichas funciona y un lingote se rechaza. `/mcdev cobrar` cambia todas las fichas por CC, también las ganadas.

- [ ] **L29, contratos y monedero.** `/mcdev contratos probar` termina con «Fallos (0)». `/mcdev publicar CTR-11` y derrotar 25 esqueletos: aviso `[Contrato] La cacería de esqueletos: +4000 CC y 3 PG`, `/mcdev saldo` sube eso y el TAB suma 3 PG. Seguir matando esqueletos no paga más. `/mcdev frontera aqui`, alejarse más de 16 bloques y volver: CTR-07 paga 3.000 CC y 2 PG. Una segunda carrera antes de 48 h se rechaza. Tras salir y volver a entrar, el saldo se conserva.

- [ ] **L30, anuncio, barras y marcador de contratos.** Con dos jugadores conectados, `/mcdev publicar CTR-11`: ambos ven el título «¡Nuevo contrato!» con el nombre, oyen el sonido y leen en el chat objetivo, premio, plazo y «Participas automáticamente». Arriba aparece una barra amarilla «La cacería de esqueletos · 2 h 00 min» que se vacía con el tiempo y se pone roja en los últimos 10 minutos. A la derecha, «Contratos» muestra a cada uno su propio avance (`Esqueleto 3/25`), sin números rojos: al matar uno, solo cambia el del que lo mató; al cobrar dice «✔ Cobrado». `/mcdev publicar CTR-21` muestra «[Activar]» y, en el marcador, «Sin activar» hasta pulsarlo. Al vencer, la barra y las líneas desaparecen. Salir y volver a entrar, cambiar de dimensión, morir y `/reload` conservan barra y marcador. Ningún cliente se desconecta.

- [ ] **L31, ajuste de administrador.** Un jugador sin OP: `/mcdev dar <nombre> 1000` se rechaza. Como OP, `/mcdev dar <otro> 5000 2`: el otro recibe el aviso, su `/mcdev saldo` y su TAB suben eso, y la consola registra quién lo hizo. `/mcdev dar <otro> -5000 -2` lo devuelve; pedir más de lo que tiene se rechaza.

- [ ] **L32, iconos en el TAB.** Con `kubejs/assets/kubejs/font/maestrias.json` y `kubejs/assets/kubejs/textures/font/` en el cliente, `/mcdev titulo MIN` muestra en el TAB el pico de diamante en lugar de «MIN»; `/mcdev titulo HER` muestra el yunque, igual que en FTB Quests, seguido del nivel cobrado y los PG. Probar MAG o NOC con cada ruta. Un cliente sin el archivo ve un recuadro en ese lugar, pero el resto del nombre se ve bien.

- [ ] **L33, guía de bienvenida.** En un mundo nuevo, al entrar se recibe «Guía de MistralCraft» con un aviso en el chat. Las 10 páginas se leen completas, sin texto cortado, con títulos en color. Salir y volver a entrar no entrega otra. `/mcdev guia` da una copia. Un segundo jugador también la recibe al entrar por primera vez.