# F5-D05 · Arquitectura propuesta

El servidor integrado y el dedicado deben ejecutar el mismo motor privado. El catálogo se versionará en datos privados del servidor. Cada publicación congelará versión de plantilla, variante, capítulo, reglas y premios, de modo que una edición posterior solo afecte a futuras publicaciones.

| Módulo | Responsabilidad y límite |
| --- | --- |
| Catálogo | Validar identificadores únicos, modalidad, plazos, restricciones y referencias a validadores. Rechazar campos obligatorios pendientes. |
| Motor | Publicar, activar, recibir evidencia, cerrar por cupo/meta/reloj y liquidar. Comprobar elegibilidad y repetición antes de cada transición. |
| Controladores | Traducir eventos del servidor a evidencia mínima con publicación, UUID, acción, objetivo, cantidad y origen. Indexar por tipo y objetivo activo. |
| Validación | Comprobar activación, capítulo, ventana temporal, procedencia, límites individuales y condiciones específicas de la ficha. |
| Persistencia | Estado versionado por temporada con secuencia de publicación, activaciones, contribuciones, evidencias consumidas, cierres y recibos. |
| Economía | Calcular CC y PG ficticios por separado. Diferenciar CC disponible, histórico y PG. En DEV registrar únicamente deltas simulados. |
| Administración | Separar consultas y mutaciones, permisos de servidor y auditoría del actor. Inspección de obra con responsable y evaluador distintos en conflicto de interés. |
| Notificaciones | Anunciar después de persistir. Recuperar el resultado con consulta si falla el mensaje. |
| FTB Quests | Proyectar descripción, activación solicitada y estado personal confirmado. Toda solicitud se revalida con el UUID del remitente. Desactivar premios duplicados del libro. |
| Auditoría | Conservar actor, origen, evidencia, capítulo, versión, instante, importes, antes/después, referencia al cierre y estado de transacción. |

## Identidad y recuperación

Asignar la publicación mediante temporada y secuencia persistente asociada a la plantilla. Mantener una sola autoridad de escritura en el hilo de servidor. Para el mínimo, guardar un agregado versionado de prueba en NBT global. En una transición, construir y validar la copia siguiente con progreso, decisión y recibo antes de sustituir el valor anterior. Evitar duplicar saldo autoritativo en NBT personal. Comprobar el coste del agregado al crecer y medir 15 jugadores antes de definir particiones.

Un recibo ordinario tiene clave (publicación, UUID). Un reintento devuelve el recibo previo. Una muerte tiene evidencia por encuentro y UUID de víctima, con relación a cada colaborador elegible. En fabricación, dos acciones legítimas idénticas requieren identidades distinguibles. Si el origen carece de una identidad recuperable, probar un protocolo de captura antes de habilitar reintentos. Guardar cierres pendientes de liquidación para participantes desconectados. Una restauración debe recuperar juntos estado y diario. Un corte de proceso, rollback externo o retiro físico de objetos exige ensayo específico. Si el recibo y el efecto resultan ambiguos, retener el caso para auditoría.

## Modalidades

- Individual y carrera usan validadores en común. Las carreras aplican cupo tres o uno según ficha. Retener casos simultáneos sin criterio ratificado. Resolver parcial o máximo al liquidar.
- Global agrega aportes por jugador y categoría bajo los mínimos, máximos y política de expiración de la ficha. Las entregas comunitarias remuneran aportes válidos incluso al expirar. Un global de combate espera la meta.
- Obra separa adjudicación, presupuesto, reserva, reparto acordado, actas e hitos. Clave de desembolso por obra, hito y beneficiario. Preservar hitos válidos ante abandono y relicitar solo el resto.
- Apertura separa recibo individual y desbloqueo global para presentes, ausentes y futuros jugadores. CTR-58 tiene condición de entrega e inauguración. Aplicar prórroga, mínimos y ajuste solo según F4-D04 §5.
- Conservar el instante de la acción y del corte. F4-D04 permite liquidación posterior para acciones legítimas previas al corte competitivo del día 28 a las 18:00 de Chile continental.

## Distribución

Excluir el directorio privado `dev/` del paquete público. Instalar el motor y sus datos en el lado servidor de la copia DEV o del dedicado cuando corresponda. Producir el ZIP público mediante lista explícita de archivos cliente autorizados. Revisar el contenido resultante para excluir scripts privados, datos, logs, documentación interna y mundos. Ensayar conexión de cliente limpio y actualización de un premio exclusivamente del lado servidor. Si FTB comparte visualización dentro de un equipo, mostrar el estado por consulta personal hasta validar una presentación individual.

## Implementación DEV de P02

Las fuentes privadas del catálogo, motor, adaptador de eventos y comandos residen en `dev/src/` dentro de la raíz de desarrollo. El único archivo ejecutable de P02 es `kubejs/server_scripts/mistral_dev.js`. El compilador PowerShell concatena los módulos en orden explícito para proporcionar un ámbito léxico compartido. El bytecode de BuiltinKubeJSPlugin en build 381 expone global como GlobalUnmodifiableMap a los scripts de servidor. La compilación evita depender de escrituras en ese objeto.

El motor usa la clave de mundo mistral_viii_dev_v1, con capítulo de ensayo C3, secuencia monotónica por mundo, publicaciones históricas y recibos identificados por publicación y UUID. Cada publicación conserva su regla. Los golpes válidos guardan contribución acumulada por UUID de víctima y jugador. La muerte guarda daño, vida máxima, instante, proximidad y autor del golpe final, además de los recibos simulados, en una sola sustitución del valor NBT. El guardado físico depende del ciclo de Minecraft. El estado expirado se materializa en el siguiente comando u operación del motor. Este primer adaptador solo procesa Withers. El libro y el sistema contable definitivo quedan para integración posterior.

## Extensión a P03–P06

Los ensayos usan la misma fábrica de publicaciones y una clave de estado de servidor por plantilla. El adaptador del Wither conserva su clave y sus ID históricos. El global identifica bajas por UUID de víctima, la fabricación acumula salidas personales y la obra asocia cada hito aceptado a su inspector y beneficiarios. Las dos rutas de magia mantienen contadores independientes y convergen en un único recibo por jugador. El archivo generado reúne los controladores. Las limitaciones pendientes están en [la lista de chequeos](F5_Chequeos_P00-P06.md).
