# Matriz de contratos de MistralCraft VIII

Fuente de diseño: F4-D04 v0.1, catálogo vigente, páginas 2–10. Las fichas conservan los máximos, parciales, condiciones y duración publicados. El anexo de Fase 3 es histórico. Las dependencias técnicas, mecanismos y controladores son propuestas de viabilidad. Todos requieren prueba de servidor antes de publicación. Las obras expresan presupuesto colectivo.

Reglas transversales de F4-D04 §1: activación previa, reloj, una finalización por UUID y publicación, plantilla individual una vez por capítulo, 48 h entre carreras, global de la misma plantilla hasta dos veces por capítulo. Primeros tres con máximo equivalente, parcial excluyente salvo autorización expresa. Aplicar condiciones especiales de entregas, aperturas y obras. Bloquear criterios pendientes y limitar la publicación al capítulo y plazo de la ficha.

## Contratos dinámicos y monedero · 18 de diciembre de 2026

El colaborador programó los contratos dinámicos sobre el motor DEV (`dev/src/28_contratos.js` y ajustes en el motor, el Wither, las obras, las bajas y el comercio). Las fichas de esta matriz se leen al compilar: cambiar aquí el premio, el capítulo o la duración cambia el script. La columna Bloqueos de 26 fichas se actualizó con los motivos concretos de su versión.

- `/mcdev contratos todos` agrupa las 64 fichas por estado. `/mcdev contratos probar` ensaya cada ficha disponible en NBT efímero, sin tocar el mundo. `/mcdev contratos CTR-xx` muestra una.
- `/mcdev publicar CTR-xx` publica una ficha disponible. CTR-07 se publica con `/mcdev frontera aqui` en el destino; CTR-50, con `/mcdev consejo aqui` en el bioma; CTR-01, con `/mcdev bioma`.
- Quedan inactivos CTR-02, CTR-42, CTR-62 y CTR-63. Las fichas con un motivo propio en el código (`mc8Reasons`) tampoco se pueden publicar: `/mcdev contratos todos` las muestra como Pendiente.
- **Pago al monedero.** Decisión del fundador del 18 de diciembre de 2026. Cada recibo de una publicación nueva suma sus CC y PG al monedero del jugador una sola vez. En las obras se paga cada hito al aceptarse, con el reparto firmado. El ganador conectado recibe el aviso `[Contrato]` y su TAB se actualiza; quien no está conectado lo ve en `/mcdev saldo`.
- Siguen simulados los recibos de publicaciones anteriores a ese día y los del ensayo MAG-I-04, que ya paga el libro de Magia.

## CTR-01 · La carrera del bioma perdido

Ratificado conceptual · Prioritario histórico · C1; primeros 3; Q* · 60 min · F4-D04 p. 2

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Visitar bioma anunciado; primera variante cerezos. |
| Recompensas | 6.000 CC / 5 PG |
| Participación y condiciones | 1.500 CC y 1 PG por punto intermedio; puntos por concretar. |
| Capítulo | C1 |
| Modalidad | primeros 3 |
| Dependencias | Biomas de la publicación |
| Mecanismo propuesto | Muestrear bioma local y conservar visitas distintas por UUID. |
| Controlador propuesto | Territorio |
| Implementación | P01 v0.4 como referencia. Carrera en el motor DEV con participación automática, sin puntos intermedios. |
| Pruebas | Local declarada por el fundador para P01. Versión del motor superada en simulación, pendiente en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. Definir puntos intermedios. |

## CTR-02 · Cartógrafos del reino

PENDIENTE · Prioritario histórico · C1; individual; Q · 6 h · F4-D04 p. 2

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Visitar llanura, bosque, bosque de abedules y río. |
| Recompensas | 6.000 CC / 4 PG |
| Participación y condiciones | Sin parcial. PENDIENTE; no activo. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Biomas de la publicación |
| Mecanismo propuesto | Muestrear bioma local y conservar visitas distintas por UUID. |
| Controlador propuesto | Territorio |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Pendiente de diseño. Publicación prohibida. |

## CTR-03 · Las ruinas olvidadas

Ratificado conceptual · Prioritario histórico · C1; individual; Q · 6 h · F4-D04 p. 2

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Entrar en estructura natural anunciada; primera variante portal en ruinas. |
| Recompensas | 6.000 CC / 4 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Estructura natural de la variante |
| Mecanismo propuesto | Validar entrada en límites naturales en el chunk ocupado. |
| Controlador propuesto | Territorio |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-03. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-04 · El primer expedicionario

Ratificado conceptual · Prioritario histórico · Primera apertura viable; un ganador; Q* · 30 min · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Ser primero en entrar a dimensión anunciada. |
| Recompensas | 8.000 CC / 6 PG |
| Participación y condiciones | 2.000 CC y 2 PG por recorrido al punto de partida. |
| Capítulo | Primera apertura viable |
| Modalidad | un ganador |
| Dependencias | Acceso dimensional habilitado |
| Mecanismo propuesto | Registrar transiciones ordenadas y acceso legítimo. |
| Controlador propuesto | Viaje |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Fijar dimensión de apertura y recorrido parcial. |

## CTR-05 · Tres caminos, un destino

Ratificado conceptual · C2; primeros 3; Q* · 2 h · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Visitar desierto, sabana y tierras baldías. |
| Recompensas | 10.000 CC / 7 PG |
| Participación y condiciones | 2.500 CC y 2 PG por dos biomas. |
| Capítulo | C2 |
| Modalidad | primeros 3 |
| Dependencias | Biomas de la publicación |
| Mecanismo propuesto | Muestrear bioma local y conservar visitas distintas por UUID. |
| Controlador propuesto | Territorio |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-05. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. |

## CTR-06 · El explorador del abismo

Ratificado conceptual · C3; individual; Q · 24 h · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Entrar en ciudad antigua natural. |
| Recompensas | 12.000 CC / 9 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | Estructura natural de la variante |
| Mecanismo propuesto | Validar entrada en límites naturales en el chunk ocupado. |
| Controlador propuesto | Territorio |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-06. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-07 · La frontera desconocida

Ratificado conceptual · C1; individual; Q · 30 min · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Llegar a coordenadas anunciadas, margen 16 bloques por eje. |
| Recompensas | 3.000 CC / 2 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Coordenadas anunciadas |
| Mecanismo propuesto | Comparar cada eje con el margen oficial. |
| Controlador propuesto | Territorio |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-07. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-08 · La expedición de los tres

Ratificado conceptual · C2; primeros 3; Q* · 2 h · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Entrar en estructura anunciada; primera variante Trail Ruins. |
| Recompensas | 10.000 CC / 7 PG |
| Participación y condiciones | 2.000 CC y 2 PG por punto intermedio; renombrado histórico. |
| Capítulo | C2 |
| Modalidad | primeros 3 |
| Dependencias | Estructura natural de la variante |
| Mecanismo propuesto | Validar entrada en límites naturales en el chunk ocupado. |
| Controlador propuesto | Territorio |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta definir el punto intermedio de Trail Ruins. |

## CTR-09 · De mundo en mundo

Ratificado conceptual · C2; individual; Q · 6 h · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Entrar en Overworld, Aether y Nether; variante según disponibilidad. |
| Recompensas | 8.000 CC / 6 PG |
| Participación y condiciones | Sin parcial; condicionado a tres dimensiones. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Acceso dimensional habilitado. Aether y Nether |
| Mecanismo propuesto | Registrar transiciones ordenadas y acceso legítimo. |
| Controlador propuesto | Viaje |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-09. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-10 · El desafío de los descubridores

Ratificado conceptual · Prioritario histórico · C1; global; Q* · 24 h · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | 15 descubrimientos globales, máximo 3 biomas distintos por jugador. |
| Recompensas | 6.000 CC / 3 PG |
| Participación y condiciones | 2.000 CC y 1 PG por aporte; liquidación al completar meta. |
| Capítulo | C1 |
| Modalidad | global |
| Dependencias | Biomas de la publicación |
| Mecanismo propuesto | Muestrear bioma local y conservar visitas distintas por UUID. |
| Controlador propuesto | Territorio |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-10. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-11 · La cacería de esqueletos

Ratificado conceptual · Prioritario histórico · C1; individual; Q · 2 h · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Derrotar personalmente 25 esqueletos comunes. |
| Recompensas | 4.000 CC / 3 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Entidad de la variante y fuente de daño |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-11. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-12 · El ejército de la noche

Ratificado conceptual · Prioritario histórico · C1; global; Q* · 24 h · F4-D04 p. 3

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Derrotar colectivamente 200 zombis comunes. |
| Recompensas | 8.000 CC / 4 PG |
| Participación y condiciones | 200 CC/baja y 1 PG/10; mínimo 10, máximo 40 por jugador; liquidación al completar meta. |
| Capítulo | C1 |
| Modalidad | global |
| Dependencias | Entidad de la variante y fuente de daño |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | P03, agregación y liquidación al completar la meta, instalado en DEV. |
| Pruebas | Simulación superada. Pendiente de ensayo en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-13 · Los tres cazadores

Ratificado conceptual · Prioritario histórico · C2; primeros 3; Q* · 2 h · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en derrotar enemigo especial anunciado; primera variante devastador. |
| Recompensas | 9.000 CC / 6 PG |
| Participación y condiciones | 2.000 CC y 1 PG por cinco saqueadores en variante inaugural. |
| Capítulo | C2 |
| Modalidad | primeros 3 |
| Dependencias | Entidad de la variante y fuente de daño. Variante inaugural definida en F4-D04 |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-13. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. |

## CTR-14 · La amenaza del Nether

Ratificado conceptual · C2; individual; Q · 2 h · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Derrotar personalmente 15 blazes en Nether. |
| Recompensas | 6.000 CC / 4 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Entidad de la variante y fuente de daño |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-14. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-15 · El terror de las cavernas

Ratificado conceptual · Prioritario histórico · C3; individual; Q · 24 h · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Derrotar jefe anunciado; primera variante Wither, contribución individual verificable. |
| Recompensas | 15.000 CC / 10 PG |
| Participación y condiciones | Sin parcial; cooperación permitida. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | Entidad de la variante y fuente de daño. Variante inaugural definida en F4-D04 |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Motor y P02 DEV implementados con recibos simulados |
| Pruebas | Simulación en Node superada. Ensayo local confirmado por el fundador en MistralCraft DEV. Multijugador pendiente. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Validar cooperación y apoyo. |

## CTR-16 · La primera sangre

Ratificado conceptual · C1; un ganador; Q* · 60 min · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primero en derrotar 30 enemigos anunciados; primera variante creepers. |
| Recompensas | 8.000 CC / 6 PG |
| Participación y condiciones | 2.000 CC y 2 PG por 15 bajas. |
| Capítulo | C1 |
| Modalidad | un ganador |
| Dependencias | Entidad de la variante y fuente de daño |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-16. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. |

## CTR-17 · Cacería de élite

Ratificado conceptual · C3; individual; Q · 24 h · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Derrotar evocador, devastador y guardián anciano. |
| Recompensas | 12.000 CC / 8 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | Entidad de la variante y fuente de daño |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-17. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-18 · El exterminio global

Ratificado conceptual · Prioritario histórico · C2; global; Q* · 24 h · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Derrotar colectivamente 300 enemigos anunciados; variante zombis, esqueletos, creepers, arañas. |
| Recompensas | 9.000 CC / 6 PG |
| Participación y condiciones | 150 CC/baja y 1 PG/10; mínimo 10, máximo 60 por jugador; liquidación al completar meta. |
| Capítulo | C2 |
| Modalidad | global |
| Dependencias | Entidad de la variante y fuente de daño |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-18. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-19 · El cazador de Cataclysm

Ratificado conceptual · Prioritario histórico · C4; individual; Q · 48 h · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Derrotar jefe habilitado de Cataclysm; primera variante Netherite Monstrosity. |
| Recompensas | 22.000 CC / 15 PG |
| Participación y condiciones | Sin parcial; cooperación con atribución; condicionado a viabilidad. |
| Capítulo | C4 |
| Modalidad | individual |
| Dependencias | Entidad de la variante y fuente de daño. Cataclysm |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-19. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Validar cooperación y apoyo. |

## CTR-20 · Los tres guerreros

Ratificado conceptual · C2; primeros 3; Q* · 90 min · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en derrotar 40 enemigos anunciados; primera variante esqueletos. |
| Recompensas | 10.000 CC / 7 PG |
| Participación y condiciones | 2.500 CC y 2 PG por 20 bajas; renombrado histórico. |
| Capítulo | C2 |
| Modalidad | primeros 3 |
| Dependencias | Entidad de la variante y fuente de daño |
| Mecanismo propuesto | Correlacionar daño y muerte con atacante, víctima y dimensión. |
| Controlador propuesto | Combate |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-20. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. |

## CTR-21 · El aprendiz de ingeniero

Ratificado conceptual · Prioritario histórico · C1; individual; F · 2 h · F4-D04 p. 4

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar personalmente 64 engranajes pequeños de Create. |
| Recompensas | 4.000 CC / 3 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. Create |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | P05, fabricación personal de engranajes, instalado en DEV. |
| Pruebas | Simulación superada. Pendiente de ensayo en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-22 · La fiebre del hierro

Ratificado conceptual · C2; individual; F · 24 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar personalmente 32 bloques de hierro desde 288 lingotes. |
| Recompensas | 12.000 CC / 6 PG |
| Participación y condiciones | Sin parcial; control antirreciclaje obligatorio. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta distinguir lingotes nuevos de bloques reciclados. |

## CTR-23 · La reserva de cobre

Ratificado conceptual · C2; individual; F · 24 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar personalmente 32 bloques de cobre desde 288 lingotes. |
| Recompensas | 9.000 CC / 5 PG |
| Participación y condiciones | Sin parcial; control antirreciclaje obligatorio. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta distinguir lingotes nuevos de bloques reciclados. |

## CTR-24 · El pedido imposible

Ratificado conceptual · Prioritario histórico · C2; primeros 3; F* · 2 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en fabricar 16 cajas de engranajes, 8 embragues y 8 inversores de giro. |
| Recompensas | 10.000 CC / 6 PG |
| Participación y condiciones | 2.500 CC y 2 PG por mitad de cada componente. |
| Capítulo | C2 |
| Modalidad | primeros 3 |
| Dependencias | Recetas y estación habilitadas. Create |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-24. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. |

## CTR-25 · Fabricantes del reino

Ratificado conceptual · Prioritario histórico · C1; individual; F · 2 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar 16 ejes, 8 engranajes pequeños y 8 grandes. |
| Recompensas | 5.000 CC / 3 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. Create |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-25. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-26 · El almacén desbordado

Ratificado conceptual · Prioritario histórico · C1; global; F* · 24 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar colectivamente 1.000 componentes; primera variante ejes. |
| Recompensas | 8.000 CC / 4 PG |
| Participación y condiciones | 40 CC/unidad y 1 PG/50; mínimo 50, máximo 200 por jugador; liquidación al alcanzar meta. |
| Capítulo | C1 |
| Modalidad | global |
| Dependencias | Recetas y estación habilitadas. Create |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-26. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-27 · La crisis energética

Ratificado conceptual · C2; individual; F · 6 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar 2 ruedas hidráulicas, 1 rueda grande y 2 rodamientos de molino de viento. |
| Recompensas | 8.000 CC / 5 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. Create |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-27. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-28 · Los tres comerciantes

Ratificado conceptual · C3; primeros 3; F* · 2 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en fabricar 16 tuberías de fluidos, 4 bombas mecánicas y 4 depósitos. |
| Recompensas | 12.000 CC / 7 PG |
| Participación y condiciones | 3.000 CC y 2 PG por mitad de cada componente. |
| Capítulo | C3 |
| Modalidad | primeros 3 |
| Dependencias | Recetas y estación habilitadas. Create |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-28. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. |

## CTR-29 · Mineros de emergencia

Ratificado conceptual · Prioritario histórico · C1; individual; V · 6 h · F4-D04 p. 5

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Extraer personalmente 32 bloques naturales de mineral de hierro y 32 de cobre. |
| Recompensas | 7.000 CC / 4 PG |
| Participación y condiciones | Sin parcial; origen verificable. Respaldo: entregar 64 hierro en bruto y 64 cobre en bruto, premio por revisar. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Procedencia natural del mineral |
| Mecanismo propuesto | Cruzar rotura personal con prueba de origen. |
| Controlador propuesto | Extracción |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | La procedencia anterior al registro y las contraptions no están cubiertas. |

## CTR-30 · La carrera industrial

Ratificado conceptual · C4; primeros 3; V* · 6 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en fabricar par de ruedas trituradoras mediante fabricadores mecánicos, autoría verificable. |
| Recompensas | 15.000 CC / 10 PG |
| Participación y condiciones | 4.000 CC y 3 PG por 6 fabricadores. Respaldo: 6 fabricadores y 1 brazo por recetas convencionales; premio parcial por revisar. |
| Capítulo | C4 |
| Modalidad | primeros 3 |
| Dependencias | Estación y proceso de la variante. Create |
| Mecanismo propuesto | Vincular entradas, proceso, operador y resultado. |
| Controlador propuesto | Proceso |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta atribuir fabricación mecánica a un jugador. |

## CTR-31 · La gran cosecha

Ratificado conceptual · Prioritario histórico · C1; individual; Q · 6 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Conseguir 64 trigos, 64 zanahorias, 64 papas y 32 remolachas. |
| Recompensas | 6.000 CC / 4 PG |
| Participación y condiciones | Sin parcial; conserva productos; adquisición posterior verificable. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Productos o reliquias del catálogo |
| Mecanismo propuesto | Registrar adquisición posterior y procedencia exigida. |
| Controlador propuesto | Adquisición |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta acreditar adquisición posterior sin reutilizar existencias. |

## CTR-32 · El banquete del reino

Ratificado conceptual · C1; individual; V · 6 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Preparar personalmente sándwich de huevo, de pollo, hamburguesa, ensalada de frutas y mixta. |
| Recompensas | 7.000 CC / 5 PG |
| Participación y condiciones | Sin parcial; recetas convencionales verificables de Farmer’s Delight. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. Farmer’s Delight |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-32. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-33 · Suministros del arquitecto

Ratificado conceptual · Prioritario histórico · C1; individual; F · 2 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar personalmente 16 faroles, 16 macetas y 8 marcos. |
| Recompensas | 5.000 CC / 3 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-33. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-34 · La cosecha de los tres

Ratificado conceptual · C2; primeros 3; Q* · 2 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en conseguir 32 tomates, 32 cebollas, 32 repollos y 32 arroz. |
| Recompensas | 8.000 CC / 5 PG |
| Participación y condiciones | 2.000 CC y 1 PG por 16 de cada producto; control préstamos circulares. |
| Capítulo | C2 |
| Modalidad | primeros 3 |
| Dependencias | Productos o reliquias del catálogo. Farmer’s Delight |
| Mecanismo propuesto | Registrar adquisición posterior y procedencia exigida. |
| Controlador propuesto | Adquisición |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta impedir préstamos circulares y liquidar parciales. |

## CTR-35 · Reforestación de MistralCraft

Ratificado conceptual · C1; individual; Q · 12 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Conseguir 32 troncos y 8 brotes de cada especie: roble, abedul, abeto y acacia. |
| Recompensas | 7.000 CC / 4 PG |
| Participación y condiciones | Sin parcial; no exige plantar. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Productos o reliquias del catálogo |
| Mecanismo propuesto | Registrar adquisición posterior y procedencia exigida. |
| Controlador propuesto | Adquisición |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta acreditar adquisición posterior de troncos y brotes. |

## CTR-36 · El granero comunitario

Ratificado conceptual · Prioritario histórico · C1; global; Q* · 24 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Entregar colectivamente 500 trigos, 500 zanahorias, 500 papas y 500 remolachas. |
| Recompensas | 8.000 CC / 4 PG |
| Participación y condiciones | 20 CC/unidad y 1 PG/100; mínimo 100, máximo 400 por jugador; remunerar aportes válidos aunque expire. |
| Capítulo | C1 |
| Modalidad | global |
| Dependencias | Inventario y depósito designado |
| Mecanismo propuesto | Retirar lote válido y registrar recibo único por aporte. |
| Controlador propuesto | Entrega |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta retirada recuperable de entregas y liquidación al vencer. |

## CTR-37 · El maestro de la decoración

Ratificado conceptual · C2; individual; F · 24 h · F4-D04 p. 6

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar 8 de cada: faroles, macetas, marcos, pinturas, estanterías, atriles, estandartes blancos, alfombras rojas, vallas roble y muros piedra labrada. |
| Recompensas | 10.000 CC / 7 PG |
| Participación y condiciones | Sin parcial. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-37. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-38 · Suministros para la ciudad

Ratificado conceptual · Prioritario histórico · C1; global; Q* · 48 h · F4-D04 p. 7

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Entregar colectivamente 600 ladrillos de piedra, 400 tablones de roble y 200 vidrios. |
| Recompensas | 12.000 CC / 6 PG |
| Participación y condiciones | 40 CC/bloque y 1 PG/50; mínimo 50; máximo individual 150 ladrillos, 100 tablones, 50 vidrios; necesidad real; remunerar válidos aunque expire. |
| Capítulo | C1 |
| Modalidad | global |
| Dependencias | Inventario y depósito designado |
| Mecanismo propuesto | Retirar lote válido y registrar recibo único por aporte. |
| Controlador propuesto | Entrega |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta documentar necesidad y retirar entregas con recuperación. |

## CTR-39 · La carrera de los constructores

Ratificado conceptual · C2; primeros 3; F* · 2 h · F4-D04 p. 7

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en fabricar 128 ladrillos de piedra, 64 paneles vidrio y 32 escaleras de ladrillos de piedra. |
| Recompensas | 10.000 CC / 7 PG |
| Participación y condiciones | 2.500 CC y 2 PG por mitad de cada material; mesa convencional, cortapiedras condicionado. |
| Capítulo | C2 |
| Modalidad | primeros 3 |
| Dependencias | Recetas y estación habilitadas |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-39. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. Resolver concurrencia y desempate. |

## CTR-40 · El festival gastronómico

Ratificado conceptual · C3; individual; V · 24 h · F4-D04 p. 7

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Preparar personalmente 3 de cada con Cooking Pot: estofado carne, sopa pollo, sopa verduras, ratatouille, pasta albóndigas. |
| Recompensas | 14.000 CC / 9 PG |
| Participación y condiciones | Sin parcial; autoría condicionada; respaldo recetas convencionales avanzadas o entrega gastronómica previa reformulación. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | Estación y proceso de la variante. Farmer’s Delight |
| Mecanismo propuesto | Vincular entradas, proceso, operador y resultado. |
| Controlador propuesto | Proceso |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta atribuir cada salida del Cooking Pot a su cocinero. |

## CTR-41 · El encargo del archimago

Ratificado conceptual · Prioritario histórico · C1; individual; F · 6 h · F4-D04 p. 7

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | A: fabricar 1 Scribe’s Table, 1 Source Jar y 1 Arcane Pedestal. B: 1 Inscription Table, 1 Arcane Cloth y 1 Arcane Ingot. |
| Recompensas | 6.000 CC / 4 PG |
| Participación y condiciones | Sin parcial; una ruta suficiente; equivalencia pendiente. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. Ars Nouveau o Iron’s Spells según ruta |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Pendiente equivalencia entre rutas mágicas. |

## CTR-42 · Cazadores de reliquias

PENDIENTE · Prioritario histórico · C2; individual; Q · 24 h · F4-D04 p. 7

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Obtener dos artefactos diferentes entre Running Shoes, Bunny Hoppers, Snorkel y Umbrella. |
| Recompensas | 10.000 CC / 7 PG |
| Participación y condiciones | Sin parcial; conservar objetos; procedencia verificable. PENDIENTE; no activo. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Productos o reliquias del catálogo. Artifacts |
| Mecanismo propuesto | Registrar adquisición posterior y procedencia exigida. |
| Controlador propuesto | Adquisición |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Pendiente de diseño. Publicación prohibida. |

## CTR-43 · La reliquia arcana

Ratificado conceptual · Prioritario histórico · C3; primeros 3; V* · 6 h · F4-D04 p. 7

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en fabricar Ring of Lesser Discount de Ars Nouveau o Ring of Mana de Iron’s Spells. |
| Recompensas | 14.000 CC / 9 PG |
| Participación y condiciones | 3.500 CC y 2 PG por Ring of Potential o 2 Arcane Ingots según ruta; autoría y equivalencia condicionadas. |
| Capítulo | C3 |
| Modalidad | primeros 3 |
| Dependencias | Estación y proceso de la variante. Ars Nouveau o Iron’s Spells según ruta |
| Mecanismo propuesto | Vincular entradas, proceso, operador y resultado. |
| Controlador propuesto | Proceso |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Pendiente equivalencia, autoría y parcial de cada ruta. |

## CTR-44 · El ritual del reino

Ratificado conceptual · Prioritario histórico · C3; global; V* · 48 h · F4-D04 p. 7

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Completar colectivamente 8 ejecuciones válidas de Ritual de Cosecha de Ars Nouveau. |
| Recompensas | 10.000 CC / 4 PG |
| Participación y condiciones | 5.000 CC y 2 PG por ritual, máximo 2/jugador; liquidación al completar meta; respaldo entrega componentes previa ratificación. |
| Capítulo | C3 |
| Modalidad | global |
| Dependencias | Ars Nouveau |
| Mecanismo propuesto | Verificar ejecución del ritual y participante. |
| Controlador propuesto | Magia |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta acreditar cada ritual ejecutado por su autor. |

## CTR-45 · El grimorio perdido

Ratificado conceptual · C1; individual; F · 6 h · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | A: fabricar 4 libros y 4 Spell Parchments en blanco. B: 4 libros y 2 Arcane Cloth. |
| Recompensas | 8.000 CC / 5 PG |
| Participación y condiciones | Sin parcial; una ruta; equivalencia por comprobar. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. Ars Nouveau o Iron’s Spells según ruta |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Pendiente equivalencia entre rutas mágicas. |

## CTR-46 · El coleccionista misterioso

Ratificado conceptual · C3; individual; Q · 48 h · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Obtener 5 distintos entre Night Vision Goggles, Cloud in a Bottle, Crystal Heart, Flippers, Roller Skates, Ice Skates y Magic Mirror. |
| Recompensas | 15.000 CC / 10 PG |
| Participación y condiciones | Sin parcial; procedencia y disponibilidad condicionadas. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | Productos o reliquias del catálogo. Catálogo de Artifacts/Relics según objetivo |
| Mecanismo propuesto | Registrar adquisición posterior y procedencia exigida. |
| Controlador propuesto | Adquisición |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Faltan procedencia y disponibilidad de cada artefacto. |

## CTR-47 · El primer alquimista

Ratificado conceptual · C2; un ganador; V* · 60 min · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primero en elaborar 3 pociones de curación, 3 de fuerza y 3 de velocidad. |
| Recompensas | 9.000 CC / 6 PG |
| Participación y condiciones | 2.000 CC y 2 PG por dos lotes; autoría condicionada. |
| Capítulo | C2 |
| Modalidad | un ganador |
| Dependencias | Estación y proceso de la variante |
| Mecanismo propuesto | Vincular entradas, proceso, operador y resultado. |
| Controlador propuesto | Proceso |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta acreditar autor y lote de elaboración de pociones. |

## CTR-48 · La colección prohibida

Ratificado conceptual · C4; primeros 3; Q* · 48 h · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en obtener Roller Skates, Ice Skates y Magma Walker de Relics. |
| Recompensas | 18.000 CC / 12 PG |
| Participación y condiciones | 4.000 CC y 3 PG por dos reliquias; procedencia, disponibilidad y antirreutilización condicionadas. |
| Capítulo | C4 |
| Modalidad | primeros 3 |
| Dependencias | Productos o reliquias del catálogo. Catálogo de Artifacts/Relics según objetivo |
| Mecanismo propuesto | Registrar adquisición posterior y procedencia exigida. |
| Controlador propuesto | Adquisición |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta validar procedencia y evitar reutilización de reliquias. |

## CTR-49 · El gran pacto arcano

Ratificado conceptual · C3; global; V* · 48 h · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | 4 aportes de cada categoría: fabricar Source Jar, Arcane Cloth, Herb Drying Rack, elaborar 3 pociones curación. |
| Recompensas | 12.000 CC / 8 PG |
| Participación y condiciones | 3.000 CC y 2 PG/aporte, máximo 4 por jugador; 16 aportes; liquidación al completar cuatro metas; libertad de especialización. |
| Capítulo | C3 |
| Modalidad | global |
| Dependencias | Adaptadores de cada categoría (Ars Nouveau, Iron’s Spells, Hexerei y alquimia) |
| Mecanismo propuesto | Agregar eventos validados por categoría y UUID. |
| Controlador propuesto | Objetivo compuesto |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta atribuir los lotes de pociones del aporte compuesto. |

## CTR-50 · La misión del consejo

Ratificado conceptual · Prioritario histórico · C4; global; V* · 72 h · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | 4 aportes por categoría: visitar bioma anunciado (una vez/jugador), derrotar 25 hostiles, fabricar 32 engranajes pequeños, 16 faroles y 1 Source Jar o Arcane Cloth. |
| Recompensas | 15.000 CC / 10 PG |
| Participación y condiciones | 3.000 CC y 2 PG/aporte, máximo 5 por jugador; 20 aportes, liquidación al completar cinco metas; especial capítulo. |
| Capítulo | C4 |
| Modalidad | global |
| Dependencias | Adaptadores de cada categoría. Create y componentes de la variante mágica |
| Mecanismo propuesto | Agregar eventos validados por categoría y UUID. |
| Controlador propuesto | Objetivo compuesto |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-50. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-51 · El museo del reino

Ratificado conceptual · C2; obra; M · 7 días · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Construir museo con Salón de la Fama, galería maestrías, reliquias, fotos y archivo histórico. |
| Recompensas | 85.000 CC / 20 PG |
| Participación y condiciones | Presupuesto total de obra, reserva 25.000 CC; hitos y licitación. |
| Capítulo | C2 |
| Modalidad | obra |
| Dependencias | Licitación, permisos e inspector |
| Mecanismo propuesto | Actas de adjudicación, aceptación de hitos e inspección. |
| Controlador propuesto | Obra |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-51. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-52 · La nueva municipalidad

Ratificado conceptual · C1; obra; M · 5 días · F4-D04 p. 8

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Construir municipalidad con recepción, consejo, tablón, información y espacio administrativo. |
| Recompensas | 65.000 CC / 16 PG |
| Participación y condiciones | Presupuesto total de obra, reserva 20.000 CC; hitos y licitación. |
| Capítulo | C1 |
| Modalidad | obra |
| Dependencias | Licitación, permisos e inspector |
| Mecanismo propuesto | Actas de adjudicación, aceptación de hitos e inspección. |
| Controlador propuesto | Obra |
| Implementación | P04, licitación, inspección y recibos por hito, instalado en DEV. |
| Pruebas | Simulación superada. Pendiente de ensayo en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-53 · El fotógrafo viajero

Ratificado conceptual · C1; individual; V · 24 h · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Capturar 4 fotos originales mediante Exposure desde cerezos, desierto, taiga nevada y jungla. |
| Recompensas | 8.000 CC / 5 PG |
| Participación y condiciones | Sin parcial; autoría y bioma verificables. |
| Capítulo | C1 |
| Modalidad | individual |
| Dependencias | Exposure. Validación de metadatos de Exposure |
| Mecanismo propuesto | Verificar captura original, autor y condiciones en origen. |
| Controlador propuesto | Fotografía |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-53. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-54 · La gran exposición

Ratificado conceptual · C2; individual; V · 48 h · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Crear 6 capturas distintas: vaca, cerezos, aldeano, esqueleto, amanecer y Deep Dark. |
| Recompensas | 12.000 CC / 7 PG |
| Participación y condiciones | Sin parcial; copias voluntarias museo; sin evaluación estética. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Exposure. Validación de metadatos de Exposure |
| Mecanismo propuesto | Verificar captura original, autor y condiciones en origen. |
| Controlador propuesto | Fotografía |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta verificar sujeto y momento de seis capturas distintas. |

## CTR-55 · El torneo del pescador

Ratificado conceptual · C1; primeros 3; V* · 90 min · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Primeros tres en capturar personalmente 20 peces con caña. |
| Recompensas | 10.000 CC / 6 PG |
| Participación y condiciones | 2.500 CC y 2 PG por 10 capturas; excluir obtención y pesca automática. |
| Capítulo | C1 |
| Modalidad | primeros 3 |
| Dependencias | Caña y captura personal |
| Mecanismo propuesto | Correlacionar captura con pescador y caña. |
| Controlador propuesto | Pesca |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta excluir pesca automática antes de clasificar capturas. |

## CTR-56 · La pesca comunitaria

Ratificado conceptual · C1; global; Q* · 24 h · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Entregar colectivamente 120 bacalaos y 120 salmones. |
| Recompensas | 4.800 CC / 4 PG |
| Participación y condiciones | 80 CC/pez y 1 PG/15; mínimo 15, máximo 60 por jugador; remunerar válidos aunque expire. |
| Capítulo | C1 |
| Modalidad | global |
| Dependencias | Inventario y depósito designado |
| Mecanismo propuesto | Retirar lote válido y registrar recibo único por aporte. |
| Controlador propuesto | Entrega |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta retirada recuperable de peces y liquidación al vencer. |

## CTR-57 · La bóveda del reino

Ratificado conceptual · C2; obra; M · 4 días · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Construir almacén protegido SecurityCraft, accesos, cámaras, alarmas y recuperación administrativa. |
| Recompensas | 45.000 CC / 12 PG |
| Participación y condiciones | Presupuesto total de obra; reserva 15.000 CC; inspección funcional. |
| Capítulo | C2 |
| Modalidad | obra |
| Dependencias | Licitación, permisos e inspector. SecurityCraft |
| Mecanismo propuesto | Actas de adjudicación, aceptación de hitos e inspección. |
| Controlador propuesto | Obra |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-57. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-58 · La apertura del portal

Ratificado conceptual · C1; apertura; V* · 48 h · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | 5 colaboradores: cada uno entrega 64 ladrillos de piedra y 16 vidrios y visita inauguración Aether. |
| Recompensas | 6.000 CC / 2 PG |
| Participación y condiciones | Pago por lote completo; remunerar aportes válidos aunque expire. 30.000 CC/10 PG colectivos iniciales. |
| Capítulo | C1 |
| Modalidad | apertura |
| Dependencias | Aether, lote e inauguración |
| Mecanismo propuesto | Cruzar recibo de entrega y asistencia por UUID. |
| Controlador propuesto | Apertura |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta conciliar entrega, asistencia e inauguración Aether. |

## CTR-59 · Alerta en el reino

Ratificado conceptual · C2; individual; F · 2 h · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar personalmente dos alarmas SecurityCraft. |
| Recompensas | 5.000 CC / 3 PG |
| Participación y condiciones | Sin parcial; recetas por comprobar. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. SecurityCraft |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-59. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-60 · Los vigilantes del reino

Ratificado conceptual · C2; individual; V · 6 h · F4-D04 p. 9

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Instalar 2 cámaras, vincularlas a monitor y usar ambas. |
| Recompensas | 8.000 CC / 5 PG |
| Participación y condiciones | Sin parcial; respaldo fabricar 2 cámaras y monitor previa ratificación. |
| Capítulo | C2 |
| Modalidad | individual |
| Dependencias | SecurityCraft |
| Mecanismo propuesto | Verificar cámaras instaladas, enlace y uso de ambas. |
| Controlador propuesto | Instalación |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta verificar vínculo y uso de las dos cámaras. |

## CTR-61 · El comerciante del pueblo

Ratificado conceptual · C3; individual; V · 12 h · F4-D04 p. 10

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Completar 20 transacciones con al menos 4 aldeanos diferentes MCA. |
| Recompensas | 7.000 CC / 4 PG |
| Participación y condiciones | Sin parcial; MCA y evento comercial condicionados. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | MCA |
| Mecanismo propuesto | Registrar transacción concluida con UUID de ambos actores. |
| Controlador propuesto | Comercio |
| Implementación | Controlador KubeJS instalado en DEV. Consulta con /mcdev contratos CTR-61. |
| Pruebas | Recibo simulado verificado en memoria. Pendiente prueba del evento real en Minecraft. |
| Bloqueos | Verificar el mecanismo y las condiciones de esta ficha. |

## CTR-62 · Los instrumentos del clima

RETIRADO · C3; individual; F · 6 h · F4-D04 p. 10

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Fabricar anemómetro, veleta y bloque pronóstico Weather2. |
| Recompensas | 8.000 CC / 5 PG |
| Participación y condiciones | Sin parcial; Weather2 y recetas condicionados. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | Recetas y estación habilitadas. Weather2 |
| Mecanismo propuesto | Validar salida y unidades de receta atribuibles al jugador. |
| Controlador propuesto | Fabricación |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Retirado el 14 de diciembre de 2026: Weather2 sale del servidor por consumo de recursos. Publicación prohibida. |

## CTR-63 · Tras la tormenta

RETIRADO · C3; individual; V · 60 min · F4-D04 p. 10

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Permanecer 5 min durante tormenta válida Weather2 en zona controlada. |
| Recompensas | 12.000 CC / 8 PG |
| Participación y condiciones | Sin parcial; protección construcciones y detección; aplazar si no se acredita. |
| Capítulo | C3 |
| Modalidad | individual |
| Dependencias | Weather2 |
| Mecanismo propuesto | Medir permanencia en zona durante fenómeno válido. |
| Controlador propuesto | Clima |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Retirado el 14 de diciembre de 2026: Weather2 sale del servidor por consumo de recursos. Publicación prohibida. |

## CTR-64 · Un pequeño paso para MistralCraft

Ratificado conceptual · C5–9; individual; V · 72 h · F4-D04 p. 10

| Campo | Detalle |
| --- | --- |
| Objetivo oficial | Viajar legítimamente a Luna de Ad Astra y regresar Overworld. |
| Recompensas | 20.000 CC / 12 PG |
| Participación y condiciones | Sin parcial; requisitos tecnológicos; sin licencia adicional. |
| Capítulo | C5–9 |
| Modalidad | individual |
| Dependencias | Acceso dimensional habilitado. Ad Astra y viaje legítimo de retorno |
| Mecanismo propuesto | Registrar transiciones ordenadas y acceso legítimo. |
| Controlador propuesto | Viaje |
| Implementación | Sin implementar |
| Pruebas | Sin prueba del contrato |
| Bloqueos | Falta acreditar viaje tecnológico y regreso sin teletransporte. |

