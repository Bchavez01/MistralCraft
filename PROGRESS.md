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
