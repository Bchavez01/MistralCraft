// Genera los capítulos de FTB Quests desde mc8Books para que textos, premios e ID coincidan con el motor.
// Sobrescribe config/ftbquests/quests: los cambios hechos con el editor del juego se pierden.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const context = vm.createContext({ServerEvents: {tick() {}}})
for (const file of ['25_catalogo_libros.js', '25_catalogo_mods.js', '25_catalogo_oficios.js', '25_libros.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', file), 'utf8'), context)
const books = vm.runInContext('mc8Books', context), questId = vm.runInContext('mc8QuestId', context), goalsOf = vm.runInContext('mc8Goals', context)
const needName = vm.runInContext('mc8NeedName', context), pages = vm.runInContext('mc8Pages', context)
const out = path.join(__dirname, '../config/ftbquests/quests')
const look = {EXP: {
    file: 'exploracion', icon: 'minecraft:compass',
    intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que hagas después. Los CC y PG son simulados en esta etapa.',
    'EXP-I-01': ['leather_boots', 'Visita una llanura, un bosque y un río.'],
    'EXP-I-02': ['bell', 'Entra en dos aldeas distintas generadas naturalmente.'],
    'EXP-I-03': ['oak_boat', 'Visita una playa y un océano.'],
    'EXP-I-04': ['spruce_sapling', 'Visita una taiga y un bosque de abedules.'],
    'EXP-II-01': ['cactus', 'Visita un desierto y una sabana.'],
    'EXP-II-02': ['snowball', 'Visita una llanura nevada y una taiga nevada.'],
    'EXP-II-03': ['crying_obsidian', 'Entra en la zona de un portal en ruinas del Overworld. No hace falta activarlo.'],
    'EXP-II-04': ['chest', 'Explora un barco naufragado generado naturalmente.'],
    'EXP-III-01': ['cocoa_beans', 'Visita una jungla y una jungla de bambú.'],
    'EXP-III-02': ['goat_horn', 'Visita una arboleda de montaña (abetal) y una cumbre escarpada o helada.'],
    'EXP-III-03': ['chiseled_sandstone', 'Entra en dos pirámides del desierto distintas.'],
    'EXP-III-04': ['glow_berries', 'Visita una cueva frondosa y una cueva de espeleotemas (kárstica).'],
    'EXP-IV-01': ['red_mushroom', 'Visita un bioma de campos de champiñones.'],
    'EXP-IV-02': ['echo_shard', 'Entra en una ciudad antigua y visita el Deep Dark. No hace falta matar al Warden.'],
    'EXP-IV-03': ['prismarine_shard', 'Entra en la zona de un monumento oceánico.'],
    'EXP-IV-04': ['ender_eye', 'Entra en una stronghold. No hace falta activar el portal ni entrar al End.']},
LCH: {
    file: 'lucha', icon: 'minecraft:iron_sword', intro: 'Marca la casilla para activar tu libro. Solo cuentan las bajas y fabricaciones posteriores. Los CC y PG son simulados en esta etapa.',
    'LCH-I-01': ['iron_sword', 'Fabrica una espada de hierro, un escudo y un arco.'],
    'LCH-I-02': ['zombie_head', 'Derrota 30 zombis y 15 esqueletos. Cuentan sus variantes.'],
    'LCH-I-03': ['gunpowder', 'Derrota 25 creepers y 20 arañas.'],
    'LCH-I-04': ['bow', 'Derrota 25 criaturas hostiles con tus propias flechas.'],
    'LCH-II-01': ['diamond_sword', 'Fabrica una espada de diamante y dos piezas distintas de armadura de hierro.'],
    'LCH-II-02': ['ender_pearl', 'Derrota 10 enderman y 10 brujas en el Overworld.'],
    'LCH-II-03': ['crossbow', 'Derrota 8 saqueadores y 3 vindicadores.'],
    'LCH-II-04': ['fermented_spider_eye', 'Derrota 10 arañas de cueva.'],
    'LCH-III-01': ['blaze_rod', 'Derrota 15 blazes, 15 esqueletos del Wither y 10 ghasts en el Nether.'],
    'LCH-III-02': ['emerald_block', 'Participa en una incursión y gánala después de activar el libro.'],
    'LCH-III-03': ['prismarine_crystals', 'Derrota 5 guardianes y 1 guardián anciano.'],
    'LCH-III-04': ['cataclysm:kobolediator_skull', 'Derrota a un gigante de Cataclysm: un Kobolediator de los templos del desierto o un Aptrgangr de la prisión helada.'],
    'LCH-IV-01': ['nether_star', 'Derrota al Wither en el Overworld o en el Nether.'],
    'LCH-IV-02': ['cataclysm:flame_eye', 'Derrota a Ignis, el jefe de fuego de Cataclysm. Se invoca en el altar de la Arena Ardiente, en el Nether.'],
    'LCH-IV-03': ['sandstone', 'Derrota al Ancient Remnant en el Overworld.'],
    'LCH-IV-04': ['netherite_scrap', 'Derrota a la Netherite Monstrosity en el Nether.']},
CON: {
    file: 'construccion', icon: 'minecraft:bricks', intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que hagas después. Al fabricar en un cortapiedras, saca las piezas con clic normal: con Mayús no se registran. Los CC y PG son simulados en esta etapa.',
    'CON-I-01': ['stone_bricks', 'Fabrica 64 ladrillos de piedra y 64 tablones.'],
    'CON-I-02': ['crafting_table', 'Fabrica un cortapiedras, una mesa de trabajo y un horno.'],
    'CON-I-03': ['oak_door', 'Fabrica 8 puertas de madera, 16 trampillas y 32 paneles de vidrio.'],
    'CON-I-04': ['oak_fence', 'Fabrica 32 vallas, 16 muros de piedra y 8 puertas de valla.'],
    'CON-II-01': ['cyan_concrete', 'Reúne en tu inventario 16 bloques de hormigón sólido de 6 colores. Puedes juntar un color cada vez.'],
    'CON-II-02': ['refurbished_furniture:oak_chair', 'Reúne en tu inventario 4 sillas, 2 mesas y 2 muebles de almacenamiento de MrCrayfish.'],
    'CON-II-03': ['flower_pot', 'Fabrica 16 macetas, 16 alfombras y 8 estandartes.'],
    'CON-II-04': ['chipped:carpenters_table', "Fabrica Carpenter's Table, Mason's Table y Glassblower de Chipped."],
    'CON-III-01': ['mcwroofs:oak_roof', "Reúne en tu inventario 16 tejados de Macaw's de cada una de 3 formas."],
    'CON-III-02': ['refurbished_furniture:red_sofa', 'Instala 2 sofás, 2 escritorios y 4 muebles de almacenamiento de MrCrayfish. Déjalos puestos hasta completarlo.'],
    'CON-III-03': ['chipped:carved_stone', 'Reúne en tu inventario 16 bloques de 8 variantes de piedra de Chipped. Puedes juntar una variante cada vez.'],
    'CON-III-04': ['orange_glazed_terracotta', 'Reúne en tu inventario 64 bloques de ladrillos y 64 de terracota vidriada.'],
    'CON-IV-01': ['mcwbridges:oak_log_bridge_middle', "Reúne en tu inventario 64 piezas de puente de madera, 32 de piedra y 16 de hierro de Macaw's Bridges."],
    'CON-IV-02': ['refurbished_furniture:television', 'Instala tú mismo 12 muebles distintos, con al menos uno de dormitorio, sala, cocina y baño. Déjalos puestos hasta completarlo.'],
    'CON-IV-03': ['mcwroofs:oak_steep_roof', 'Reúne en tu inventario 64 tejados normales, 32 de inclinación pronunciada y 32 remates superiores.'],
    'CON-IV-04': ['chiseled_quartz_block', 'Reúne en tu inventario 32 bloques de cuarzo tallado, ladrillos de piedra negra pulida, cobre cortado encerado y terracota vidriada blanca.']},
ING: {
    file: 'ingenieria', icon: 'create:cogwheel', intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que hagas después: los avances de Create que usa este libro se reinician al activarlo. Los CC y PG son simulados en esta etapa.',
    'ING-I-01': ['create:andesite_alloy', 'Fabrica 32 aleaciones de andesita, 16 engranajes pequeños y 8 grandes.'],
    'ING-I-02': ['create:wrench', 'Fabrica una llave inglesa, 16 ejes y 8 cajas de engranajes.'],
    'ING-I-03': ['create:water_wheel', 'Instala una rueda hidráulica y consigue que genere movimiento.'],
    'ING-I-04': ['create:iron_sheet', 'Usa una prensa mecánica y obtén 16 láminas de hierro y 16 de cobre.'],
    'ING-II-01': ['create:windmill_bearing', 'Construye y pon en marcha un molino de viento.'],
    'ING-II-02': ['create:large_cogwheel', 'Conecta un engranaje grande con uno pequeño y une dos ejes con una cinta.'],
    'ING-II-03': ['create:millstone', 'Usa una piedra de molino y obtén 32 unidades de harina de trigo.'],
    'ING-II-04': ['create:encased_fan', 'Procesa materiales con un ventilador encapsulado.'],
    'ING-III-01': ['create:brass_ingot', 'Obtén 64 lingotes de latón, fabrica un mezclador mecánico y consigue un quemador con un blaze capturado.'],
    'ING-III-02': ['create:fluid_pipe', 'Fabrica 32 tuberías de fluidos, 2 bombas mecánicas y 4 depósitos.'],
    'ING-III-03': ['create:goggles', 'Lee un medidor de estrés con las gafas de ingeniero y obtén un controlador de velocidad rotacional.'],
    'ING-III-04': ['create:mechanical_arm', 'Programa un brazo mecánico para que transporte objetos.'],
    'ING-IV-01': ['create:steam_engine', 'Construye y pon en marcha un motor de vapor.'],
    'ING-IV-02': ['create:mechanical_crafter', 'Instala y alimenta fabricadores mecánicos y obtén 2 ruedas trituradoras.'],
    'ING-IV-03': ['create:crushing_wheel', 'Haz funcionar un par de ruedas trituradoras a velocidad máxima.'],
    'ING-IV-04': ['create:brass_casing', 'Programa un brazo mecánico con 10 destinos de salida o más.']},
// Libros con mods: el icono sale del primer objetivo salvo que se indique otro.
MAG: {
    file: {A: 'magia_ars', B: 'magia_iron'}, icon: {A: 'ars_nouveau:novice_spell_book', B: 'irons_spellbooks:iron_spell_book'}, intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que hagas después. El nivel IV requiere Exploración III. Los CC y PG son simulados en esta etapa.',
    'MAG-I-01': ['book', 'Fabrica 12 libros y 12 botellas de vidrio.'],
    'MAG-I-02': ['lectern', 'Fabrica un atril, un caldero y 4 estanterías.'],
    'MAG-I-03': {A: 'Fabrica tu primer grimorio, Novice Spell Book, y su mesa, Scribe\'s Table.', B: 'Fabrica tu primer grimorio, Ironbound Tome, y su mesa, Inscription Table.'},
    'MAG-I-04': {A: 'Lanza 20 hechizos de Ars Nouveau, con 3 combinaciones de glifos distintas.', B: 'Lanza 20 hechizos de Iron\'s Spells, con 3 hechizos distintos.'},
    'MAG-II-01': ['brewing_stand', 'Saca del soporte de pociones 3 pociones de curación, 3 de fuerza y 3 de velocidad.'],
    'MAG-II-02': {A: 'Fabrica Imbuement Chamber, Source Jar y Agronomic Sourcelink.', B: 'Fabrica Scroll Forge, Arcane Anvil y una pieza de Wandering Magician.'},
    'MAG-II-03': {A: 'Aprende 6 glifos nuevos.', B: 'Inscribe 6 hechizos distintos en tu grimorio.'},
    'MAG-II-04': {A: 'Derrota 25 criaturas hostiles con daño de hechizos de Ars Nouveau.', B: 'Derrota 25 criaturas hostiles con daño de hechizos de Iron\'s Spells.'},
    'MAG-III-01': ['brewing_stand', 'Saca del soporte 3 pociones de fuerza II, 3 de curación II y 3 de resistencia al fuego extendida.'],
    'MAG-III-02': {A: 'Fabrica Mage\'s Spell Book.', B: 'Fabrica Apprentice\'s Spell Book.'},
    'MAG-III-03': {A: 'Fabrica Enchanting Apparatus, Arcane Core y 8 Arcane Pedestals.', B: 'Reúne las cuatro piezas de una armadura de escuela de Iron\'s.'},
    'MAG-III-04': {A: 'Lanza 30 hechizos ofensivos, 20 de utilidad y 10 de curación, todos de Ars Nouveau.', B: 'Lanza 30 hechizos ofensivos, 20 de utilidad y 10 de curación, todos de Iron\'s Spells.'},
    'MAG-IV-01': {A: 'Fabrica Archmage Spell Book.', B: 'Fabrica Ancient Codex.'},
    'MAG-IV-02': {A: 'Reúne las cuatro piezas de armadura arcana de Ars Nouveau.', B: 'Reúne las cuatro piezas de Netherite Battlemage.'},
    'MAG-IV-03': {A: 'Inicia 3 rituales distintos en el Ritual Brazier.', B: 'Mejora 3 hechizos distintos en el Arcane Anvil.'},
    'MAG-IV-04': {A: 'Derrota 75 hostiles con magia de Ars Nouveau, entre ellos 5 endermen y 5 blazes, llevando el Archmage Spell Book.', B: 'Derrota 75 hostiles con magia de Iron\'s Spells, entre ellos 5 endermen y 5 blazes, llevando un grimorio avanzado de Iron\'s.'}},
BRU: {
    file: 'brujeria', icon: 'hexerei:willow_broom', intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que hagas después. Las piezas que salen del Mixing Cauldron o del secadero cuentan al tenerlas en el inventario. El nivel III requiere Magia II. Los CC y PG son simulados en esta etapa.',
    'BRU-I-01': 'Fabrica el Book of Shadows y su altar.',
    'BRU-I-02': 'Cosecha maduras 16 plantas de cada una de 4 especies de Hexerei.',
    'BRU-I-03': 'Consigue un Pestle and Mortar y fabrica un Herb Drying Rack.',
    'BRU-I-04': 'Fabrica un Mixing Cauldron e instálalo.',
    'BRU-II-01': 'Reúne 4 utensilios de preparación distintos de Hexerei.',
    'BRU-II-02': 'Cosecha 32 plantas maduras de al menos 2 especies.',
    'BRU-II-03': 'Consigue un Candle Dipper e instala 8 velas de Hexerei.',
    'BRU-II-04': 'Consigue una escoba.',
    'BRU-III-01': 'Domestica un cuervo y consigue una Crow Flute.',
    'BRU-III-02': 'Instala un Sage Burning Plate y fabrica 4 Sage Bundles.',
    'BRU-III-03': 'Fabrica las tres piezas de la Witch Armor.',
    'BRU-III-04': 'Reúne 3 accesorios de escoba distintos.',
    'BRU-IV-01': 'Reúne los 3 modelos de escoba.',
    'BRU-IV-02': 'Instala 24 velas y al menos 4 colores distintos de vela.',
    'BRU-IV-03': 'Reúne 6 objetos avanzados distintos de Hexerei.',
    'BRU-IV-04': 'Recorre 2.000 bloques montado en escoba, sin teletransportarte, y visita 4 biomas en ella.'},
REL: {
    file: 'reliquias', icon: 'minecraft:spyglass', intro: 'Marca la casilla para activar tu libro. Solo cuentan los contenedores naturales que abras por primera vez después. El nivel III requiere Lucha II y el IV, Exploración III. Los CC y PG son simulados en esta etapa.',
    'REL-I-01': ['compass', 'Fabrica una brújula, un mapa vacío y un catalejo.'],
    'REL-I-02': 'Encuentra un artefacto o una reliquia en un contenedor natural sin abrir.',
    'REL-I-03': 'Abre un cofre de tesoro enterrado.',
    'REL-I-04': 'Equipa 3 artefactos o reliquias distintos.',
    'REL-II-01': 'Abre 5 contenedores naturales distintos de estructuras.',
    'REL-II-02': 'Derrota 2 Mimics.',
    'REL-II-03': 'Lleva equipados 3 artefactos o reliquias a la vez.',
    'REL-II-04': 'Sube una reliquia hasta el nivel 3.',
    'REL-III-01': 'Descubre 8 artefactos o reliquias distintos en contenedores naturales.',
    'REL-III-02': 'Abre 3 cofres de minas, mazmorras o fortalezas.',
    'REL-III-03': 'Ocupa 4 tipos de ranura distintos a la vez con artefactos o reliquias.',
    'REL-III-04': 'Sube 2 reliquias hasta el nivel 5.',
    'REL-IV-01': 'Descubre 15 artefactos o reliquias distintos.',
    'REL-IV-02': 'Abre 3 cofres de ciudad antigua.',
    'REL-IV-03': 'Sube una reliquia hasta el nivel 10.',
    'REL-IV-04': 'Descubre 20 artefactos o reliquias distintos y abre 30 contenedores naturales.'},
SEG: {
    file: 'seguridad', icon: 'securitycraft:keypad', intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que fabriques o instales después, y lo instalado debe seguir en pie hasta completar cada objetivo. Los CC y PG son simulados en esta etapa.',
    'SEG-I-01': 'Fabrica un Universal Block Reinforcer y un Universal Block Remover.',
    'SEG-I-02': 'Refuerza o coloca bloques reforzados en 64 posiciones distintas.',
    'SEG-I-03': 'Fabrica e instala una puerta con teclado.',
    'SEG-I-04': 'Instala una cámara de seguridad y fabrica un monitor.',
    'SEG-II-01': 'Instala un cofre con contraseña.',
    'SEG-II-02': 'Fabrica un lector de tarjetas y una tarjeta.',
    'SEG-II-03': 'Instala 2 emisores láser.',
    'SEG-II-04': 'Instala una alarma y 2 detectores: radar portátil, detector de cambios o luz con sensor.',
    'SEG-III-01': 'Instala 4 cámaras y fabrica un monitor.',
    'SEG-III-02': 'Instala 4 detectores.',
    'SEG-III-03': 'Instala un Inventory Scanner.',
    'SEG-III-04': 'Fabrica 4 módulos distintos.',
    'SEG-IV-01': 'Instala 2 Retinal Scanners.',
    'SEG-IV-02': 'Instala un Sonic Security System y 2 dispositivos de acceso compatibles.',
    'SEG-IV-03': 'Instala 4 alarmas, 4 sensores y 8 repetidores.',
    'SEG-IV-04': 'Mantén en pie a la vez 128 bloques reforzados, 4 cámaras, 2 accesos, 1 escáner y 1 alarma.'},
NOC: {
    file: {A: 'noche_vampiro', B: 'noche_cazador'}, icon: {A: 'vampirism:vampire_fang', B: 'vampirism:hunter_intel_0'}, intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que hagas después; los niveles de facción cuentan si subes al menos uno tras activarlo. El nivel III requiere Magia II al vampiro y Lucha II al cazador. Sin combates entre jugadores. Los CC y PG son simulados en esta etapa.',
    'NOC-I-01': {A: 'Conviértete en vampiro.', B: 'Conviértete en cazador.'},
    'NOC-I-02': {A: 'Reúne 5 botellas de sangre.', B: 'Cosecha 8 ajos maduros.'},
    'NOC-I-03': 'Visita un bosque de vampiros.',
    'NOC-I-04': 'Alcanza el nivel 2 de tu facción.',
    'NOC-II-01': 'Alcanza el nivel 4 de tu facción.',
    'NOC-II-02': {A: 'Fabrica un ataúd.', B: 'Fabrica una mesa de investigación de cazador.'},
    'NOC-II-03': {A: 'Derrota 10 cazadores.', B: 'Derrota 10 vampiros.'},
    'NOC-II-04': 'Desbloquea 3 habilidades.',
    'NOC-III-01': 'Alcanza el nivel 8 de tu facción.',
    'NOC-III-02': {A: 'Fabrica e instala un Altar of Infusion, con su pilar y su punta.', B: 'Fabrica e instala una mesa de armas de cazador.'},
    'NOC-III-03': {A: 'Consigue un Heart Seeker o un Heart Striker mejorado.', B: 'Consigue un hacha o una ballesta de cazador mejorada.'},
    'NOC-III-04': {A: 'Derrota 20 cazadores.', B: 'Derrota 20 vampiros.'},
    'NOC-IV-01': 'Desbloquea 8 habilidades.',
    'NOC-IV-02': {A: 'Derrota 5 cazadores avanzados.', B: 'Derrota 5 vampiros avanzados.'},
    'NOC-IV-03': {A: 'Derrota 30 cazadores, 10 de ellos dentro de una aldea.', B: 'Derrota 30 vampiros, 10 de ellos dentro de una aldea.'},
    'NOC-IV-04': 'Alcanza el nivel 14 de tu facción.'},
DIM: {
    file: 'jefes', icon: 'minecraft:dragon_head', intro: 'Marca la casilla para activar tu libro. Solo cuentan los combates posteriores. Contra los jefes basta con haberles hecho daño antes de su muerte. El nivel III requiere Lucha III. Los CC y PG son simulados en esta etapa.',
    'DIM-I-01': 'Entra al Aether y fabrica una espada de Skyroot.',
    'DIM-I-02': 'Participa en la derrota de un Slider.',
    'DIM-I-03': 'Participa en la derrota de la Valkyrie Queen.',
    'DIM-I-04': 'Participa en la derrota de un guardián anciano.',
    'DIM-II-01': 'Participa en la derrota del Sun Spirit.',
    'DIM-II-02': 'Derrota 15 blazes y 10 esqueletos del Wither en el Nether.',
    'DIM-II-03': 'Derrota 20 hostiles del Aether de al menos 3 tipos.',
    'DIM-II-04': 'Vence otra vez a un jefe de los niveles I o II, en un combate distinto.',
    'DIM-III-01': 'Participa en la derrota de un Warden.',
    'DIM-III-02': 'Entra al Otherside y derrota allí 15 criaturas nativas de 3 tipos.',
    'DIM-III-03': 'Participa en la derrota del Wither.',
    'DIM-III-04': 'Reúne 3 equipos avanzados distintos de al menos 2 dimensiones: Aether, Nether u Otherside.',
    'DIM-IV-01': 'Participa en la derrota del Ender Dragon.',
    'DIM-IV-02': 'Participa en la derrota de 3 Stalkers.',
    'DIM-IV-03': 'Resucita al Ender Dragon y participa en un nuevo combate contra él.',
    'DIM-IV-04': 'Tras cobrar el nivel III, derrota 4 tipos de jefe en al menos 3 dimensiones.'},
VID: {
    file: 'vida', icon: 'minecraft:emerald', intro: 'Marca la casilla para activar tu libro. Los corazones se leen al hablar con cada aldeano. Un edificio cuenta si lo registras estando dentro. Los rangos de MCA se reinician al activarlo y vuelven al recalcularse. Los CC y PG son simulados en esta etapa.',
    'VID-I-01': 'Habla con 10 aldeanos distintos de MCA.',
    'VID-I-02': 'Llega a 10 corazones con un aldeano.',
    'VID-I-03': 'Haz 10 intercambios con aldeanos.',
    'VID-I-04': 'Registra una vivienda con el plano de MCA.',
    'VID-II-01': 'Llega a 25 corazones con 3 aldeanos.',
    'VID-II-02': 'Haz 30 intercambios con aldeanos de 3 profesiones.',
    'VID-II-03': 'Registra 3 viviendas nuevas.',
    'VID-II-04': 'Alcanza el rango de Merchant, el equivalente de residente.',
    'VID-III-01': 'Registra 5 edificios nuevos.',
    'VID-III-02': 'Haz 75 intercambios con al menos 5 aldeanos.',
    'VID-III-03': 'Cásate (A) o llega a 100 corazones con 3 aldeanos (B).',
    'VID-III-04': 'Alcanza el rango de Noble.',
    'VID-IV-01': 'Registra una biblioteca y una armería.',
    'VID-IV-02': 'Haz 10 intercambios con cada uno de 10 aldeanos.',
    'VID-IV-03': 'Cría a un hijo hasta adulto (A) o consigue 3 viviendas nuevas habitadas (B).',
    'VID-IV-04': 'Alcanza el rango de Mayor.'},
CAZ: {
    file: 'caza', icon: 'minecraft:crossbow', intro: 'Marca la casilla para activar tu libro. Solo cuentan las presas que derrotes después. Valen los animales de granja y las crías; no los domados con dueño. El nivel III requiere Exploración II. Los CC y PG son simulados en esta etapa.',
    'CAZ-I-01': ['beef', 'Caza 15 vacas.'],
    'CAZ-I-02': ['porkchop', 'Caza 15 cerdos.'],
    'CAZ-I-03': ['chicken', 'Caza 20 gallinas.'],
    'CAZ-I-04': ['mutton', 'Caza 15 ovejas.'],
    'CAZ-II-01': ['rabbit_foot', 'Caza 10 conejos.'],
    'CAZ-II-02': ['undergarden:brute_spawn_egg', 'Caza 10 jabalíes: Brutes de Undergarden o Hoglins del Nether.'],
    'CAZ-II-03': ['cod', 'Caza 10 animales acuáticos: peces, calamares, delfines, tortugas, ajolotes o los de Undergarden, Otherside, Cataclysm y Man O\' War.'],
    'CAZ-II-04': ['hexerei:crow_spawn_egg', 'Caza 5 animales salvajes de mods. En el Overworld: cuervos, búhos, oddions y Man O\' War. También los del Aether, Undergarden, Otherside y los planetas.'],
    'CAZ-III-01': 'Caza 5 depredadores de mods: Wilden, arañas de hielo, Brutes, Gwibs, Cockatrices, Martian Raptors, Sculk Centipedes o Sculk Snappers.',
    'CAZ-III-02': 'Caza 5 bestias de climas fríos: osos polares, cabras, arañas de hielo o carneros de Glacio.',
    'CAZ-III-03': 'Caza 5 bestias de jungla: loros, ocelotes o pandas. Sin dueño.',
    'CAZ-III-04': 'Caza 12 especies distintas de fauna, de Minecraft o de mods.',
    'CAZ-IV-01': 'Caza 5 bestias peligrosas: Hoglins, Brutes, Greater Dwellers, Wilden Guardians o Chimeras, arañas de hielo, Moglers, Cockatrices, Sculk Centipedes o Amethyst Crabs.',
    'CAZ-IV-02': 'Caza 3 criaturas raras: champiñacas, pandas, sniffers, Man O\' War, Aerwhales, Smog Mogs, carneros de Glacio, Wilden Chimeras o Amethyst Crabs.',
    'CAZ-IV-03': 'Caza 20 animales con flechas disparadas por tu arco o ballesta.',
    'CAZ-IV-04': 'Caza 20 especies distintas de fauna, de Minecraft o de mods.'},
MIN: {
    file: 'mineria', icon: 'minecraft:diamond_pickaxe', intro: 'Marca la casilla para activar tu libro. Cuentan los bloques que extraigas después, no los objetos: Fortuna y Toque de seda no cambian la cuenta. Lo que coloque cualquier jugador no cuenta. Valen todas las variantes de cada mena. Los CC y PG son simulados en esta etapa.',
    'MIN-I-01': 'Extrae 64 menas de carbón.',
    'MIN-I-02': 'Extrae 32 menas de hierro.',
    'MIN-I-03': 'Extrae 32 menas de cobre.',
    'MIN-I-04': 'Extrae 256 bloques de piedra. No vale la roca ni la pizarra.',
    'MIN-II-01': 'Extrae 32 menas de oro. Valen las del Nether.',
    'MIN-II-02': 'Extrae 64 menas de redstone.',
    'MIN-II-03': 'Extrae 16 menas de lapislázuli.',
    'MIN-II-04': 'Extrae 8 menas de diamante.',
    'MIN-III-01': 'Extrae 32 menas de diamante.',
    'MIN-III-02': 'Extrae 8 menas de esmeralda.',
    'MIN-III-03': 'Extrae 512 bloques de pizarra profunda.',
    'MIN-III-04': 'Extrae una mena de 4 minerales de mods distintos. En el Overworld: zinc, plata, mitril, torio, magnetita y tungsteno. También los de otras dimensiones y planetas.',
    'MIN-IV-01': 'Extrae 16 escombros ancestrales.',
    'MIN-IV-02': 'Extrae 64 menas de diamante.',
    'MIN-IV-03': 'Extrae 128 menas de cuarzo del Nether.',
    'MIN-IV-04': 'Extrae 2.000 menas naturales de cualquier mineral. La piedra y la pizarra no suman.'},
AGR: {
    file: 'agricultura', icon: 'minecraft:wheat', intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que coseches o críes después. La planta debe estar madura; vale romperla o recogerla con clic derecho. Las calabazas y los melones cuentan si siguen unidos a su tallo. Los CC y PG son simulados en esta etapa.',
    'AGR-I-01': 'Cosecha 64 plantas maduras de trigo.',
    'AGR-I-02': 'Cosecha 64 plantas maduras de zanahoria.',
    'AGR-I-03': 'Cosecha 64 plantas maduras de papa.',
    'AGR-I-04': 'Haz nacer 10 crías dando de comer a sus padres. Los huevos de tortuga, rana y sniffer no cuentan.',
    'AGR-II-01': 'Cosecha 128 plantas maduras de remolacha.',
    'AGR-II-02': 'Cosecha 64 calabazas que hayan crecido en tu huerto.',
    'AGR-II-03': 'Cosecha 4 cultivos maduros distintos de mods, como repollo, cebolla, tomate, arroz o ajo.',
    'AGR-II-04': 'Haz nacer 25 crías.',
    'AGR-III-01': 'Cosecha 512 cultivos maduros de cualquier tipo.',
    'AGR-III-02': 'Haz nacer crías de 5 especies distintas.',
    'AGR-III-03': 'Cosecha 10 cultivos maduros distintos.',
    'AGR-III-04': 'Cosecha 128 cultivos maduros de mods.',
    'AGR-IV-01': 'Cosecha 2.000 cultivos maduros de cualquier tipo.',
    'AGR-IV-02': 'Haz nacer 100 crías.',
    'AGR-IV-03': 'Cosecha 20 cultivos maduros distintos, de Minecraft y de mods.',
    'AGR-IV-04': 'Cosecha 512 cultivos maduros de mods.'},
GAS: {
    file: 'gastronomia', icon: 'farmersdelight:cooking_pot', intro: 'Marca la casilla para activar tu libro. Cuenta lo que saques tú de la mesa de trabajo, del horno o de la Cooking Pot. La sartén, la tabla de cortar y las máquinas no registran quién cocinó. El nivel III requiere Agricultura II. Los CC y PG son simulados en esta etapa.',
    'GAS-I-01': 'Fabrica 64 panes.',
    'GAS-I-02': 'Fabrica 16 galletas.',
    'GAS-I-03': "Fabrica un cuchillo y una Cooking Pot de Farmer's Delight.",
    'GAS-I-04': 'Fabrica 4 alimentos distintos.',
    'GAS-II-01': 'Prepara 8 platos distintos.',
    'GAS-II-02': "Prepara 16 sándwiches de Farmer's Delight: de huevo, pollo o tocino, hamburguesa o wrap de cordero.",
    'GAS-II-03': "Prepara 16 ensaladas de Farmer's Delight: mixta, de frutas, del Nether o Gleaming Salad.",
    'GAS-II-04': 'Fabrica 8 pasteles o tartas enteras. Las porciones no cuentan.',
    'GAS-III-01': 'Prepara 15 platos distintos.',
    'GAS-III-02': "Prepara 64 comidas elaboradas: guisos, sopas, pastas y platos servidos de Farmer's Delight.",
    'GAS-III-03': 'Come 20 alimentos distintos. Las porciones que se comen de un bloque no cuentan.',
    'GAS-III-04': 'Prepara 8 banquetes: pollo asado, calabaza rellena, jamón glaseado, Shepherd\'s Pie, Gleaming Salad o Rice Roll Medley.',
    'GAS-IV-01': 'Prepara 25 platos distintos, con recetas de mods.',
    'GAS-IV-02': 'Prepara 256 comidas elaboradas.',
    'GAS-IV-03': 'Come 40 alimentos distintos.',
    'GAS-IV-04': 'Prepara 4 unidades de cada uno de estos platos: Squid Ink Pasta, Ratatouille, Baked Cod Stew, Pasta with Meatballs y Grilled Salmon.'},
HER: {
    file: 'herreria', icon: 'minecraft:anvil', intro: 'Marca la casilla para activar tu libro. Solo cuenta lo que fabriques, encantes o repares después. El nivel III requiere Minería II. Los CC y PG son simulados en esta etapa.',
    'HER-I-01': 'Fabrica un pico, un hacha, una pala y una azada de hierro.',
    'HER-I-02': 'Fabrica las 4 piezas de la armadura de hierro.',
    'HER-I-03': 'Fabrica un yunque.',
    'HER-I-04': 'Fabrica un alto horno.',
    'HER-II-01': 'Fabrica un pico, un hacha, una pala y una azada de diamante.',
    'HER-II-02': 'Fabrica las 4 piezas de la armadura de diamante.',
    'HER-II-03': 'Encanta 5 objetos en la mesa de encantamientos. Los libros aplicados en el yunque no cuentan.',
    'HER-II-04': 'Fabrica 5 escudos.',
    'HER-III-01': 'Aplica 4 patrones de adorno distintos a piezas de armadura en la mesa de herrería.',
    'HER-III-02': 'Fabrica 5 armas de mods distintas en la mesa de trabajo o en la de herrería.',
    'HER-III-03': 'Repara 10 herramientas o armas en el yunque. Renombrarlas no cuenta, y las armaduras tampoco.',
    'HER-III-04': 'Encanta 15 objetos en la mesa de encantamientos.',
    'HER-IV-01': 'Mejora a netherita las 4 piezas de una armadura de diamante.',
    'HER-IV-02': 'Mejora a netherita un pico, un hacha, una pala y una azada de diamante.',
    'HER-IV-03': 'Aplica 8 patrones de adorno distintos.',
    'HER-IV-04': "Fabrica 10 armas avanzadas distintas: de Iron's Spells, Cataclysm, Deeper and Darker, Undergarden, las definitivas de Vampirism o la espada de gravitita."}}
const goalIcon = {llanura: 'grass_block', bosque: 'oak_log', 'río': 'water_bucket', playa: 'sand',
    'océano': 'kelp', taiga: 'spruce_log', abedules: 'birch_log', aldea: 'emerald',
    desierto: 'sand', sabana: 'acacia_log', 'llanura nevada': 'snow_block', 'taiga nevada': 'spruce_sapling',
    'portal en ruinas': 'obsidian', naufragio: 'spyglass', jungla: 'jungle_log', 'jungla de bambú': 'bamboo',
    'arboleda de montaña': 'powder_snow_bucket', cima: 'packed_ice', 'pirámide': 'sandstone',
    'cueva frondosa': 'moss_block', 'cueva de espeleotemas': 'pointed_dripstone', 'campos de champiñones': 'mycelium',
    'Deep Dark': 'sculk', 'ciudad antigua': 'reinforced_deepslate', 'monumento oceánico': 'prismarine',
    stronghold: 'stone_bricks'}
const item = id => {
    if (!id) throw Error('Falta un icono')
    return id.includes(':') ? id : 'minecraft:' + id
}
const iconOf = goal => goal.icon || (goal.items ? goal.items[0] : goal.mobs ? goal.mobs[0] + '_spawn_egg' : null)
const q = JSON.stringify
const number = n => n.toLocaleString('es-CL')
// Recompensas visibles, sin entrega: el motor paga. El tipo custom no da nada y FTB Quests lo marca como cobrado.
const prizes = r => [{slot: 0xC1, title: number(r.cc) + ' CC', icon: 'minecraft:gold_nugget'},
    {slot: 0xC2, title: r.pg + ' PG', icon: 'minecraft:experience_bottle'}]
function write(name, text) {
    fs.mkdirSync(path.dirname(path.join(out, name)), {recursive: true})
    fs.writeFileSync(path.join(out, name), text)
}
const lang = {}
// Los libros de ruta única salen en dos capítulos. {A, B} en un texto, un icono o un archivo es el de cada ruta.
const chapters = Object.entries(books).flatMap(([code, book]) => pages(book).map(route => ({code, book, route})))
const files = chapters.map(({code, route}) => (look[code].file[route] || look[code].file) + '.snbt')
const folder = path.join(out, 'chapters')
if (fs.existsSync(folder)) fs.readdirSync(folder).filter(name => !files.includes(name)).forEach(name => fs.rmSync(path.join(folder, name)))
chapters.forEach(({code, book, route}, order) => {
    const pick = value => value && value[route] ? value[route] : value
    const style = look[code], quests = [], file = pick(style.file)
    const id = ([level, c], t) => questId(book, level, c, t, route)
    const plain = name => route ? name.replace(/^[AB] · /, '') : name
    const full = book.name + (route ? ' · ' + book.routes[route] : '')
    const start = [0, 0], chapter = id(start, 0xFFFF)
    lang[`chapter.${chapter}.title`] = full
    function quest({n, title, text, icon, x, y, needs = [], tasks, type = 'custom', size = 1, early = false, prize, only = 0}) {
        lang[`quest.${id(n, 0)}.title`] = title
        lang[`quest.${id(n, 0)}.quest_desc`] = text
        tasks.forEach((t, i) => { lang[`task.${id(n, t.slot || i + 1)}.title`] = t.title })
        const rewards = prize ? prizes(prize) : []
        rewards.forEach(r => { lang[`reward.${id(n, r.slot)}.title`] = r.title })
        quests.push(`\t\t{
\t\t\tdependencies: [${needs.map(d => q(Array.isArray(d) ? id(d, 0) : d)).join(', ')}]
\t\t\ticon: { id: ${q(icon)} }
\t\t\tid: ${q(id(n, 0))}${only ? '\n\t\t\tmax_completable_dependents: ' + only : ''}${early ? '\n\t\t\tprogression_mode: "flexible"' : ''}
\t\t\trewards: [${rewards.map(r => `
\t\t\t\t{
\t\t\t\t\tauto: "no_toast"
\t\t\t\t\ticon: { id: ${q(r.icon)} }
\t\t\t\t\tid: ${q(id(n, r.slot))}
\t\t\t\t\ttype: "custom"
\t\t\t\t}`).join('')}
\t\t\t]
\t\t\tsize: ${size.toFixed(1)}d
\t\t\ttasks: [
${tasks.map((t, i) => `\t\t\t\t{
\t\t\t\t\ticon: { id: ${q(t.icon)} }
\t\t\t\t\tid: ${q(id(n, t.slot || i + 1))}
\t\t\t\t\ttype: ${q(type)}
\t\t\t\t}`).join('\n')}
\t\t\t]
\t\t\tx: ${x.toFixed(2)}d
\t\t\ty: ${y.toFixed(2)}d
\t\t}`)
    }
    // Elección de ruta: una misión común de la que cuelgan las dos activaciones. FTB Quests deja completar una sola y
    // bloquea la otra con todo lo que depende de ella. Está en el capítulo A; el B la muestra con un enlace.
    const choice = questId(book, 0, 1, 0, 'A'), other = route && book.routes[route === 'A' ? 'B' : 'A']
    const warning = route && [`Elegirás ${book.routes[route]}. El libro de ${other} quedará bloqueado y no podrás cambiar de ruta después.`, '']
    if (route === 'A') {
        quest({n: [0, 1], title: 'Elige tu ruta', icon: 'minecraft:oak_sign', x: -3, y: 0, only: 1, type: 'checkmark',
            text: [`Este libro tiene dos rutas: ${book.routes.A} y ${book.routes.B}. Cada una tiene su propio capítulo.`, '',
                'Dan los mismos premios y solo puedes hacer una. Lee las dos antes de activar: la elección es definitiva.'],
            tasks: [{title: 'Entendido', icon: 'minecraft:oak_sign'}]})
    }
    quest({n: start, title: 'Activa tu libro' + (route ? ': ' + book.routes[route] : ''), text: [...route ? warning : [], style.intro],
        icon: 'minecraft:writable_book', x: 0, y: 0, size: 1.5, needs: route ? [choice] : [],
        type: 'checkmark', tasks: [{title: 'Activar ' + full, icon: 'minecraft:writable_book'}]})
    let before = start
    book.levels.forEach((level, depth) => {
        const x = depth * 6, middle = (level.challenges.length - 1) / 2
        const locked = depth ? ['', `Puedes avanzar desde ya. El premio se libera al completar el nivel ${book.levels[depth - 1].name}.`] : []
        const needs = (level.needs || []).map(need => need.split('|').filter(option => !route || !option.includes(':') || option[0] === route).join('|'))
            .map(need => ({slot: 241, title: 'Requiere ' + needName(need, book), icon: 'minecraft:writable_book'}))
        level.challenges.forEach((c, i) => {
            const goals = c.repeat
                ? Array.from({length: c.repeat}, (_, v) => [c.places[0], ` ${v + 1} de ${c.repeat}`])
                : goalsOf(c).map((name, v) => {
                    const goal = (c.goals || []).find(g => g.name === name)
                    // La posición en el catálogo fija el ID de la tarea, igual que en el motor.
                    return [plain(name), (goal && goal.count > 1 ? ' × ' + goal.count : '') + (goal && goal.pending ? ' (pendiente)' : ''), goal && iconOf(goal), v + 1, goal && goal.route]
                }).filter(entry => !route || !entry[4] || entry[4] === route)
            const pending = c.pending ? ['', 'PENDIENTE: ' + c.pending] : []
            const routes = !route && c.goals && c.goals.some(g => g.route)
                ? ['', `Ruta A (${book.routes.A}) o ruta B (${book.routes.B}): basta completar una. Al terminarla, las tareas de la otra se marcan solas.`] : []
            const said = pick(style[c.id])
            const [icon, text] = Array.isArray(said) ? said : [iconOf(c.goals.find(g => !route || !g.route || g.route === route)), said]
            quest({n: [depth + 1, i + 1], title: c.name, text: [text, ...routes, ...pending, ...locked], prize: c, icon: item(icon),
                x: x + 3, y: (i - middle) * 1.5, needs: [before], early: depth > 0,
                tasks: goals.map(([name, count, icon, slot]) => ({slot, title: name[0].toUpperCase() + name.slice(1) + count, icon: item(icon || goalIcon[name])}))
                    .concat(depth ? {slot: 240, title: `Nivel ${book.levels[depth - 1].name} completo`, icon: 'minecraft:golden_apple'} : [], needs)})
        })
        before = [depth + 1, 15]
        quest({n: before, title: `Nivel ${level.name} completo`, text: ['Completa los cuatro desafíos del nivel.'], prize: level.bonus,
            icon: 'minecraft:golden_apple', x: x + 6, y: 0, size: 1.5, needs: level.challenges.map((_, i) => [depth + 1, i + 1]),
            tasks: [{title: 'Bono de nivel', icon: 'minecraft:gold_ingot'}]})
    })
    quest({n: [5, 15], title: 'Maestría completa', text: ['Completa los cuatro niveles del libro.'], prize: book.mastery,
        icon: 'minecraft:nether_star', x: book.levels.length * 6 + 3, y: 0, size: 2, needs: [before],
        tasks: [{title: 'Bono de maestría', icon: 'minecraft:nether_star'}]})
    write(`chapters/${file}.snbt`, `{
\tdefault_quest_shape: "circle"
\tfilename: ${q(file)}
\tgroup: ""
\ticon: { id: ${q(pick(style.icon))} }
\tid: ${q(chapter)}
\torder_index: ${order}
\tquest_links: [${route !== 'B' ? ' ' : `
\t\t{
\t\t\tid: ${q(id([0, 1], 0xFFFE))}
\t\t\tlinked_quest: ${q(choice)}
\t\t\tx: -3.00d
\t\t\ty: 0.00d
\t\t}
\t`}]
\tquests: [
${quests.join('\n')}
\t]
}
`)
})
write('data.snbt', '{\n\tfallback_locale: "en_us"\n\tversion: 13\n}\n')
write('chapter_groups.snbt', '{\n\tchapter_groups: [ ]\n}\n')
// en_us es el idioma de respaldo de FTB Quests: los textos en español aparecen con cualquier idioma.
write('lang/en_us.snbt', '{\n' + Object.keys(lang).sort().map(k => `\t${k}: ${Array.isArray(lang[k])
    ? '[' + lang[k].map(q).join(', ') + ']' : q(lang[k])}`).join('\n') + '\n}\n')
console.log('Libros generados en ' + out)
