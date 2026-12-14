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
