// Libros de maestría con mods: Libro de Maestrías v0.2 (docs/F5_Libros.md). Premios del PDF, que suman con PLAN.
// Cazatormentas (TOR) queda fuera: Weather2 se retiró el 14 de diciembre de 2026.
//
// Tipos de objetivo además de los de 25_catalogo_libros.js:
//   event  hechos que avisa un mod o el juego. on: brew, cast, inscribe, ritual, harvest, loot, find, relic, trade,
//          talk, hearts, tame. ids filtra el hecho (ID o expresión con ^). tag exige una categoría del hecho.
//          each: unidades por clave (by elige el campo; por defecto key). max: guarda el mayor valor y no suma.
//   stat   valor leído del mod. stat: vampirism_level, vampirism_skills, ars_glyphs. gain: cuenta lo ganado desde la
//          activación. Sin gain: alcanzar la cantidad subiendo al menos una vez desde la activación.
//   worn   artefactos y reliquias en ranuras de Curios. mode: ids (distintos desde la activación), now (a la vez),
//          slots (tipos de ranura distintos a la vez).
//   ride   montado en vehicles. by: distance (bloques sin saltos ni teletransporte) o biome (biomas distintos).
//   build  edificios de MCA registrados con el jugador dentro. types filtra el tipo. occupied: con un aldeano viviendo.
// Opciones de kill: monster (cualquier hostil), magic (daño de Ars o Iron's), holding (con uno de esos objetos),
//   village (víctima dentro de una aldea), assist (cuenta para todos los que la dañaron), other (víctima distinta de
//   las acreditadas en esos desafíos), each con by type o dim, afterLevel (después de recibir ese bono del libro).
// route: A o B. Basta completar una ruta en cada desafío. singleRoute en el libro: se elige al
// activarlo y la otra queda bloqueada. magic en el libro: mods cuyos hechizos y grimorios cuentan en cada ruta.
// pending en un objetivo: aún no se puede comprobar.
// needs en un nivel: libros y niveles exigidos para cobrar. | separa alternativas. 'A:MAG-II' solo se exige en esa ruta.
let mc8MagicBooks = ['ars_nouveau:archmage_spell_book', 'irons_spellbooks:netherite_spell_book',
    'irons_spellbooks:dragonskin_spell_book', 'irons_spellbooks:legendary_spell_book']
let mc8Hunters = ['vampirism:hunter', 'vampirism:hunter_imob', 'vampirism:advanced_hunter', 'vampirism:advanced_hunter_imob']
let mc8Vampires = ['vampirism:vampire', 'vampirism:vampire_imob', 'vampirism:advanced_vampire', 'vampirism:advanced_vampire_imob',
    'vampirism:vampire_baron']
let mc8HexPlants = ['hexerei:belladonna_plant', 'hexerei:mandrake_plant', 'hexerei:mugwort_bush', 'hexerei:yellow_dock_bush', 'hexerei:sage_crop']
let mc8Relics = ['#artifacts:artifacts', '^relics:']
let mc8Detectors = ['securitycraft:portable_radar', 'securitycraft:block_change_detector', 'securitycraft:motion_activated_light']
let mc8Access = ['securitycraft:keypad', 'securitycraft:keypad_door', 'securitycraft:scanner_door', 'securitycraft:keycard_reader',
    'securitycraft:keycard_lock', 'securitycraft:retinal_scanner']
let mc8Bosses = ['aether:slider', 'aether:valkyrie_queen', 'aether:sun_spirit', 'minecraft:elder_guardian', 'minecraft:warden',
    'minecraft:wither', 'minecraft:ender_dragon', 'deeperdarker:stalker']
let mc8Houses = ['house', 'big_house']

Object.assign(mc8Books, {
    MAG: {number: 5, name: 'Magia y Alquimia', mastery: {cc: 24750, pg: 40}, singleRoute: true,
        routes: {A: 'Ars Nouveau', B: "Iron's Spells"}, magic: {A: ['ars_nouveau'], B: ['irons_spellbooks']}, levels: [
        {name: 'I', bonus: {cc: 4040, pg: 5}, challenges: [
            {id: 'MAG-I-01', name: 'Los primeros conocimientos', cc: 3420, pg: 3, goals: [
                {name: 'libros', kind: 'craft', items: ['minecraft:book'], count: 12},
                {name: 'botellas de vidrio', kind: 'craft', items: ['minecraft:glass_bottle'], count: 12}]},
            {id: 'MAG-I-02', name: 'El estudio del aprendiz', cc: 3420, pg: 3, goals: [
                {name: 'atril', kind: 'craft', items: ['minecraft:lectern'], count: 1},
                {name: 'caldero', kind: 'craft', items: ['minecraft:cauldron'], count: 1},
                {name: 'estanterías', kind: 'craft', items: ['minecraft:bookshelf'], count: 4}]},
            {id: 'MAG-I-03', name: 'El primer grimorio', cc: 4560, pg: 5, goals: [
                {name: 'A · Novice Spell Book', route: 'A', kind: 'craft', items: ['ars_nouveau:novice_spell_book'], count: 1},
                {name: "A · Scribe's Table", route: 'A', kind: 'craft', items: ['ars_nouveau:scribes_table'], count: 1},
                {name: 'B · Ironbound Tome', route: 'B', kind: 'craft', items: ['irons_spellbooks:iron_spell_book'], count: 1},
                {name: 'B · Inscription Table', route: 'B', kind: 'craft', items: ['irons_spellbooks:inscription_table'], count: 1}]},
            {id: 'MAG-I-04', name: 'El despertar de la magia', cc: 4560, pg: 5, goals: [
                {name: 'hechizos lanzados', kind: 'event', on: 'cast', icon: 'minecraft:blaze_powder', count: 20},
                {name: 'A · combinaciones distintas', route: 'A', kind: 'event', on: 'cast', ids: ['ars_nouveau'], each: 1,
                    icon: 'ars_nouveau:novice_spell_book', count: 3},
                {name: 'B · hechizos distintos', route: 'B', kind: 'event', on: 'cast', ids: ['irons_spellbooks'], each: 1,
                    icon: 'irons_spellbooks:iron_spell_book', count: 3}]}
        ]},
        {name: 'II', bonus: {cc: 10050, pg: 10}, challenges: [
            {id: 'MAG-II-01', name: 'El alquimista', cc: 9400, pg: 10, goals: [
                {name: 'pociones de curación', kind: 'event', on: 'brew', ids: ['minecraft:healing', 'minecraft:strong_healing'],
                    icon: 'minecraft:glistering_melon_slice', count: 3},
                {name: 'pociones de fuerza', kind: 'event', on: 'brew', ids: ['minecraft:strength', 'minecraft:long_strength', 'minecraft:strong_strength'],
                    icon: 'minecraft:blaze_powder', count: 3},
                {name: 'pociones de velocidad', kind: 'event', on: 'brew', ids: ['minecraft:swiftness', 'minecraft:long_swiftness', 'minecraft:strong_swiftness'],
                    icon: 'minecraft:sugar', count: 3}]},
            {id: 'MAG-II-02', name: 'El laboratorio arcano', cc: 9400, pg: 10, goals: [
                {name: 'A · Imbuement Chamber', route: 'A', kind: 'craft', items: ['ars_nouveau:imbuement_chamber'], count: 1},
                {name: 'A · Source Jar', route: 'A', kind: 'craft', items: ['ars_nouveau:source_jar'], count: 1},
                {name: 'A · Agronomic Sourcelink', route: 'A', kind: 'craft', items: ['ars_nouveau:agronomic_sourcelink'], count: 1},
                {name: 'B · Scroll Forge', route: 'B', kind: 'craft', items: ['irons_spellbooks:scroll_forge'], count: 1},
                {name: 'B · Arcane Anvil', route: 'B', kind: 'craft', items: ['irons_spellbooks:arcane_anvil'], count: 1},
                {name: 'B · pieza de Wandering Magician', route: 'B', kind: 'craft', icon: 'irons_spellbooks:wandering_magician_helmet', count: 1,
                    items: ['^irons_spellbooks:wandering_magician_(helmet|chestplate|leggings|boots)$']}]},
            {id: 'MAG-II-03', name: 'La expansión del grimorio', cc: 11750, pg: 14, goals: [
                {name: 'A · glifos aprendidos', route: 'A', kind: 'stat', stat: 'ars_glyphs', gain: true, icon: 'ars_nouveau:scribes_table', count: 6},
                {name: 'B · hechizos inscritos distintos', route: 'B', kind: 'event', on: 'inscribe', each: 1,
                    icon: 'irons_spellbooks:inscription_table', count: 6}]},
            {id: 'MAG-II-04', name: 'Defensa sobrenatural', cc: 9400, pg: 10, goals: [
                {name: 'hostiles derrotados con hechizos', kind: 'kill', monster: true, magic: true, mobs: ['minecraft:zombie'],
                    icon: 'minecraft:enchanted_book', count: 25}]}
        ]},
        {name: 'III', bonus: {cc: 17000, pg: 15}, challenges: [
            {id: 'MAG-III-01', name: 'La alquimia superior', cc: 16000, pg: 15, goals: [
                {name: 'pociones de fuerza II', kind: 'event', on: 'brew', ids: ['minecraft:strong_strength'], icon: 'minecraft:glowstone_dust', count: 3},
                {name: 'pociones de curación II', kind: 'event', on: 'brew', ids: ['minecraft:strong_healing'], icon: 'minecraft:glistering_melon_slice', count: 3},
                {name: 'pociones de resistencia al fuego extendida', kind: 'event', on: 'brew', ids: ['minecraft:long_fire_resistance'],
                    icon: 'minecraft:magma_cream', count: 3}]},
            {id: 'MAG-III-02', name: 'El grimorio del maestro', cc: 16000, pg: 15, goals: [
                {name: "A · Mage's Spell Book", route: 'A', kind: 'craft', items: ['ars_nouveau:apprentice_spell_book'], count: 1},
                {name: "B · Apprentice's Spell Book", route: 'B', kind: 'craft', items: ['irons_spellbooks:gold_spell_book'], count: 1}]},
            {id: 'MAG-III-03', name: 'El artesano de lo imposible', cc: 20000, pg: 21, goals: [
                {name: 'A · Enchanting Apparatus', route: 'A', kind: 'craft', items: ['ars_nouveau:enchanting_apparatus'], count: 1},
                {name: 'A · Arcane Core', route: 'A', kind: 'craft', items: ['ars_nouveau:arcane_core'], count: 1},
                {name: 'A · Arcane Pedestals', route: 'A', kind: 'craft', items: ['ars_nouveau:arcane_pedestal'], count: 8},
                {name: 'B · piezas de armadura de escuela', route: 'B', kind: 'hold', each: 1, icon: 'irons_spellbooks:pyromancer_chestplate', count: 4,
                    items: ['^irons_spellbooks:(pyromancer|cryomancer|electromancer|archevoker|cultist|plagued|shadowwalker|priest)_(helmet|chestplate|leggings|boots)$'],
                    group: '^irons_spellbooks:.+_(helmet|chestplate|leggings|boots)$'}]},
            {id: 'MAG-III-04', name: 'Dominio de las artes arcanas', cc: 16000, pg: 15, goals: [
                {name: 'lanzamientos ofensivos', kind: 'event', on: 'cast', tag: 'ofensivo', icon: 'minecraft:fire_charge', count: 30},
                {name: 'lanzamientos de utilidad', kind: 'event', on: 'cast', tag: 'utilidad', icon: 'minecraft:feather', count: 20},
                {name: 'lanzamientos de curación', kind: 'event', on: 'cast', tag: 'curacion', icon: 'minecraft:golden_apple', count: 10}]}
        ]},
        {name: 'IV', bonus: {cc: 24850, pg: 20}, needs: ['EXP-III'], challenges: [
            {id: 'MAG-IV-01', name: 'El gran archimago', cc: 28850, pg: 28, goals: [
                {name: 'A · Archmage Spell Book', route: 'A', kind: 'craft', items: ['ars_nouveau:archmage_spell_book'], count: 1},
                {name: 'B · Ancient Codex', route: 'B', kind: 'craft', items: ['irons_spellbooks:netherite_spell_book'], count: 1}]},
            {id: 'MAG-IV-02', name: 'Las reliquias del poder', cc: 28850, pg: 28, goals: [
                {name: 'A · piezas de armadura arcana', route: 'A', kind: 'hold', each: 1, icon: 'ars_nouveau:battlemage_robes', count: 4,
                    items: ['^ars_nouveau:(sorcerer|arcanist|battlemage)_(hood|robes|leggings|boots)$'], group: '^ars_nouveau:.+_(hood|robes|leggings|boots)$'},
                {name: 'B · piezas de armadura Netherite Battlemage', route: 'B', kind: 'hold', each: 1, icon: 'irons_spellbooks:netherite_mage_chestplate', count: 4,
                    items: ['^irons_spellbooks:netherite_mage_(helmet|chestplate|leggings|boots)$'], group: '^irons_spellbooks:netherite_mage_(.+)$'}]},
            {id: 'MAG-IV-03', name: 'Más allá de los límites', cc: 28850, pg: 28, goals: [
                {name: 'A · rituales distintos', route: 'A', kind: 'event', on: 'ritual', each: 1, icon: 'ars_nouveau:ritual_brazier', count: 3},
                {name: 'B · hechizos distintos mejorados en el Arcane Anvil', route: 'B', kind: 'event', on: 'anvil', each: 1, icon: 'irons_spellbooks:arcane_anvil',
                    count: 3}]},
            {id: 'MAG-IV-04', name: 'La prueba definitiva', cc: 28850, pg: 28, goals: [
                {name: 'hostiles con grimorio avanzado', kind: 'kill', monster: true, magic: true, holding: mc8MagicBooks, mobs: ['minecraft:zombie'],
                    icon: 'minecraft:enchanted_book', count: 75},
                {name: 'endermen con grimorio avanzado', kind: 'kill', magic: true, holding: mc8MagicBooks, mobs: ['minecraft:enderman'], count: 5},
                {name: 'blazes con grimorio avanzado', kind: 'kill', magic: true, holding: mc8MagicBooks, mobs: ['minecraft:blaze'], count: 5}]}
        ]}
    ]},
    BRU: {number: 6, name: 'Señor de la Brujería', mastery: {cc: 27000, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 5000, pg: 5}, challenges: [
            {id: 'BRU-I-01', name: 'El libro de las sombras', cc: 5000, pg: 5, goals: [
                {name: 'Book of Shadows', kind: 'craft', items: ['hexerei:book_of_shadows'], count: 1},
                {name: 'altar', kind: 'craft', items: ['hexerei:book_of_shadows_altar', '^hexerei:.+_altar$'], icon: 'hexerei:book_of_shadows_altar', count: 1}]},
            {id: 'BRU-I-02', name: 'El recolector de hierbas', cc: 5000, pg: 5, goals: [
                {name: 'plantas cosechadas (16 de cada una)', kind: 'event', on: 'harvest', ids: mc8HexPlants, each: 16, by: 'id',
                    icon: 'hexerei:belladonna_flowers', count: 4}]},
            {id: 'BRU-I-03', name: 'El taller de la bruja', cc: 5000, pg: 5, goals: [
                {name: 'Pestle and Mortar', kind: 'hold', items: ['hexerei:pestle_and_mortar'], count: 1},
                {name: 'Herb Drying Rack', kind: 'craft', items: ['hexerei:herb_drying_rack', '^hexerei:.+_drying_rack$'], icon: 'hexerei:herb_drying_rack', count: 1}]},
            {id: 'BRU-I-04', name: 'El primer caldero', cc: 5000, pg: 5, goals: [
                {name: 'Mixing Cauldron fabricado', kind: 'craft', items: ['hexerei:mixing_cauldron'], count: 1},
                {name: 'Mixing Cauldron instalado', kind: 'place', items: ['hexerei:mixing_cauldron'], count: 1}]}
        ]},
        {name: 'II', bonus: {cc: 12120, pg: 10}, challenges: [
            {id: 'BRU-II-01', name: 'Las primeras mezclas', cc: 13300, pg: 14, goals: [
                {name: 'utensilios de preparación distintos', kind: 'hold', each: 1, group: '^hexerei:(.+)$', icon: 'hexerei:herb_jar', count: 4,
                    items: ['hexerei:pestle_and_mortar', 'hexerei:herb_drying_rack', '^hexerei:.+_drying_rack$', 'hexerei:candle_dipper',
                        'hexerei:herb_jar', 'hexerei:waxing_kit', 'hexerei:mixing_cauldron', 'hexerei:sage_burning_plate']}]},
            {id: 'BRU-II-02', name: 'El herbolario', cc: 10640, pg: 10, goals: [
                {name: 'plantas maduras cosechadas', kind: 'event', on: 'harvest', ids: mc8HexPlants, icon: 'hexerei:mandrake_root', count: 32},
                {name: 'especies distintas', kind: 'event', on: 'harvest', ids: mc8HexPlants, each: 1, by: 'id', icon: 'hexerei:mugwort_leaves', count: 2}]},
            {id: 'BRU-II-03', name: 'La luz de la bruja', cc: 10640, pg: 10, goals: [
                {name: 'Candle Dipper', kind: 'hold', items: ['hexerei:candle_dipper'], count: 1},
                {name: 'velas colocadas', kind: 'place', items: ['hexerei:candle'], count: 8},
                {name: 'Candle Dipper instalado', kind: 'place', items: ['hexerei:candle_dipper'], count: 1}]},
            {id: 'BRU-II-04', name: 'El despertar del vuelo', cc: 13300, pg: 14, goals: [
                {name: 'escoba', kind: 'hold', items: ['^hexerei:(willow|mahogany|witch_hazel)_broom$'], icon: 'hexerei:willow_broom', count: 1}]}
        ]},
        {name: 'III', bonus: {cc: 19040, pg: 15}, needs: ['MAG-II'], challenges: [
            {id: 'BRU-III-01', name: 'El compañero de las sombras', cc: 16880, pg: 15, goals: [
                {name: 'cuervo domesticado', kind: 'event', on: 'tame', ids: ['hexerei:crow'], icon: 'hexerei:crow_flute', count: 1},
                {name: 'Crow Flute', kind: 'hold', items: ['hexerei:crow_flute'], count: 1}]},
            {id: 'BRU-III-02', name: 'El ritual de purificación', cc: 16880, pg: 15, goals: [
                {name: 'Sage Burning Plate instalado', kind: 'place', items: ['hexerei:sage_burning_plate'], count: 1},
                {name: 'Sage Bundles', kind: 'craft', items: ['hexerei:sage_bundle'], count: 4}]},
            {id: 'BRU-III-03', name: 'Las vestiduras de la bruja', cc: 21100, pg: 21, goals: [
                {name: 'piezas de Witch Armor', kind: 'craft', each: 1, items: ['^hexerei:witch_(helmet|chestplate|boots)$'], group: '^hexerei:witch_(.+)$',
                    icon: 'hexerei:witch_chestplate', count: 3}]},
            {id: 'BRU-III-04', name: 'La escoba encantada', cc: 21100, pg: 21, goals: [
                {name: 'accesorios distintos', kind: 'hold', each: 1, group: '^hexerei:(.+)$', icon: 'hexerei:broom_seat', count: 3,
                    items: ['^hexerei:(broom_(brush|seat|netherite_tip|waterproof_tip|keychain|thruster_brush)|herb_enhanced_broom_brush|moon_dust_brush|(small|medium|large|ender|replacer)_satchel)$']}]}
        ]},
        {name: 'IV', bonus: {cc: 27030, pg: 20}, challenges: [
            {id: 'BRU-IV-01', name: 'La colección de escobas', cc: 33150, pg: 28, goals: [
                {name: 'modelos de escoba', kind: 'hold', each: 1, items: ['^hexerei:(willow|mahogany|witch_hazel)_broom$'], group: '^hexerei:(.+)$',
                    icon: 'hexerei:mahogany_broom', count: 3}]},
            {id: 'BRU-IV-02', name: 'El círculo de las velas', cc: 26520, pg: 20, goals: [
                {name: 'velas colocadas', kind: 'place', items: ['hexerei:candle', '#minecraft:candles'], icon: 'hexerei:candle', count: 24},
                {name: 'colores de vela', kind: 'place', distinct: true, items: ['^minecraft:.+_candle$'], icon: 'minecraft:purple_candle', count: 4}]},
            {id: 'BRU-IV-03', name: 'El taller ancestral', cc: 33150, pg: 28, goals: [
                {name: 'objetos avanzados distintos', kind: 'hold', each: 1, group: '^hexerei:(.+)$', icon: 'hexerei:crystal_ball', count: 6,
                    items: ['^hexerei:(crystal_ball|blood_sigil|crow_ankh_amulet|gold_rings|reading_glasses|warhammer|mushroom_witch_hat|coffer|entangled_coffer|candelabra|dowsing_rod|book_of_colors)$']}]},
            {id: 'BRU-IV-04', name: 'El dominio de los cielos', cc: 33150, pg: 28, goals: [
                {name: 'bloques en escoba', kind: 'ride', by: 'distance', vehicles: ['hexerei:broom'], icon: 'hexerei:witch_hazel_broom', count: 2000},
                {name: 'biomas visitados en escoba', kind: 'ride', by: 'biome', each: 1, vehicles: ['hexerei:broom'], icon: 'minecraft:map', count: 4}]}
        ]}
    ]},
    REL: {number: 7, name: 'Cazador de Reliquias', mastery: {cc: 23250, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 4100, pg: 5}, challenges: [
            {id: 'REL-I-01', name: 'La primera pista', cc: 3180, pg: 3, goals: [
                {name: 'brújula', kind: 'craft', items: ['minecraft:compass'], count: 1},
                {name: 'mapa vacío', kind: 'craft', items: ['minecraft:map'], count: 1},
                {name: 'catalejo', kind: 'craft', items: ['minecraft:spyglass'], count: 1}]},
            {id: 'REL-I-02', name: 'Mi primer tesoro', cc: 4240, pg: 5, goals: [
                {name: 'artefacto o reliquia en botín natural', kind: 'event', on: 'find', icon: 'artifacts:lucky_scarf', count: 1}]},
            {id: 'REL-I-03', name: 'El tesoro enterrado', cc: 4240, pg: 5, goals: [
                {name: 'cofre del tesoro enterrado', kind: 'event', on: 'loot', ids: ['minecraft:chests/buried_treasure'], each: 1,
                    icon: 'minecraft:heart_of_the_sea', count: 1}]},
            {id: 'REL-I-04', name: 'El pequeño coleccionista', cc: 4240, pg: 5, goals: [
                {name: 'artefactos o reliquias equipados distintos', kind: 'worn', mode: 'ids', items: mc8Relics, icon: 'artifacts:running_shoes', count: 3}]}
        ]},
        {name: 'II', bonus: {cc: 10050, pg: 10}, challenges: [
            {id: 'REL-II-01', name: 'Secretos olvidados', cc: 9400, pg: 10, goals: [
                {name: 'contenedores naturales distintos', kind: 'event', on: 'loot', each: 1, icon: 'minecraft:chest', count: 5}]},
            {id: 'REL-II-02', name: 'El cofre viviente', cc: 11750, pg: 14, goals: [
                {name: 'Mimics', kind: 'kill', mobs: ['artifacts:mimic'], count: 2}]},
            {id: 'REL-II-03', name: 'El poder oculto', cc: 9400, pg: 10, goals: [
                {name: 'artefactos o reliquias equipados a la vez', kind: 'worn', mode: 'now', items: mc8Relics, icon: 'artifacts:power_glove', count: 3}]},
            {id: 'REL-II-04', name: 'El despertar de la reliquia', cc: 9400, pg: 10, goals: [
                {name: 'reliquia en nivel 3', kind: 'event', on: 'relic', max: true, each: 3, icon: 'minecraft:experience_bottle', count: 1}]}
        ]},
        {name: 'III', bonus: {cc: 16100, pg: 15}, needs: ['LCH-II'], challenges: [
            {id: 'REL-III-01', name: 'Las riquezas del pasado', cc: 17750, pg: 21, goals: [
                {name: 'artefactos o reliquias descubiertos distintos', kind: 'event', on: 'find', each: 1, icon: 'artifacts:cross_necklace', count: 8}]},
            {id: 'REL-III-02', name: 'Tesoros de las profundidades', cc: 14200, pg: 15, goals: [
                {name: 'cofres subterráneos', kind: 'event', on: 'loot', each: 1, icon: 'minecraft:rail', count: 3,
                    ids: ['minecraft:chests/abandoned_mineshaft', 'minecraft:chests/simple_dungeon', '^minecraft:chests/stronghold_',
                        '^minecraft:chests/ancient_city']}]},
            {id: 'REL-III-03', name: 'El equipamiento ancestral', cc: 14200, pg: 15, goals: [
                {name: 'tipos de ranura ocupados a la vez', kind: 'worn', mode: 'slots', items: mc8Relics, icon: 'artifacts:night_vision_goggles', count: 4}]},
            {id: 'REL-III-04', name: 'El poder en evolución', cc: 17750, pg: 21, goals: [
                {name: 'reliquias en nivel 5', kind: 'event', on: 'relic', max: true, each: 5, icon: 'minecraft:experience_bottle', count: 2}]}
        ]},
        {name: 'IV', bonus: {cc: 23260, pg: 20}, needs: ['EXP-III'], challenges: [
            {id: 'REL-IV-01', name: 'El museo del reino', cc: 28550, pg: 28, goals: [
                {name: 'artefactos o reliquias descubiertos distintos', kind: 'event', on: 'find', each: 1, icon: 'artifacts:golden_hook', count: 15}]},
            {id: 'REL-IV-02', name: 'Los tesoros prohibidos', cc: 22840, pg: 20, goals: [
                {name: 'cofres de ciudad antigua', kind: 'event', on: 'loot', each: 1, ids: ['^minecraft:chests/ancient_city'],
                    icon: 'minecraft:echo_shard', count: 3}]},
            {id: 'REL-IV-03', name: 'La reliquia definitiva', cc: 28550, pg: 28, goals: [
                {name: 'reliquia en nivel 10', kind: 'event', on: 'relic', max: true, each: 10, icon: 'minecraft:nether_star', count: 1}]},
            {id: 'REL-IV-04', name: 'La colección legendaria', cc: 28550, pg: 28, goals: [
                {name: 'artefactos o reliquias descubiertos distintos', kind: 'event', on: 'find', each: 1, icon: 'artifacts:crystal_heart', count: 20},
                {name: 'contenedores naturales distintos', kind: 'event', on: 'loot', each: 1, icon: 'minecraft:barrel', count: 30}]}
        ]}
    ]},
    SEG: {number: 8, name: 'Maestro de la Seguridad', mastery: {cc: 24000, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 4000, pg: 5}, challenges: [
            {id: 'SEG-I-01', name: 'El equipo del guardia', cc: 4000, pg: 5, goals: [
                {name: 'Universal Block Reinforcer', kind: 'craft', items: ['^securitycraft:universal_block_reinforcer_lvl[123]$'],
                    icon: 'securitycraft:universal_block_reinforcer_lvl1', count: 1},
                {name: 'Universal Block Remover', kind: 'craft', items: ['securitycraft:universal_block_remover'], count: 1}]},
            {id: 'SEG-I-02', name: 'Los primeros refuerzos', cc: 4000, pg: 5, goals: [
                {name: 'posiciones reforzadas', kind: 'place', items: ['^securitycraft:reinforced_'], icon: 'securitycraft:reinforced_stone', count: 64}]},
            {id: 'SEG-I-03', name: 'Acceso restringido', cc: 4000, pg: 5, goals: [
                {name: 'puerta con teclado fabricada', kind: 'craft', items: ['securitycraft:keypad_door_item'], count: 1},
                {name: 'puerta con teclado instalada', kind: 'place', items: ['securitycraft:keypad_door'], icon: 'securitycraft:keypad_door_item', count: 1}]},
            {id: 'SEG-I-04', name: 'Los ojos del guardián', cc: 4000, pg: 5, goals: [
                {name: 'cámara instalada', kind: 'place', items: ['securitycraft:security_camera'], count: 1},
                {name: 'monitor fabricado', kind: 'craft', items: ['securitycraft:camera_monitor'], count: 1},
                {name: 'cámara fabricada', kind: 'craft', items: ['securitycraft:security_camera'], count: 1}]}
        ]},
        {name: 'II', bonus: {cc: 11000, pg: 10}, challenges: [
            {id: 'SEG-II-01', name: 'La caja fuerte', cc: 11000, pg: 10, goals: [
                {name: 'cofre con contraseña instalado', kind: 'place', items: ['securitycraft:keypad_chest'], count: 1}]},
            {id: 'SEG-II-02', name: 'Identificación electrónica', cc: 11000, pg: 10, goals: [
                {name: 'lector de tarjetas', kind: 'craft', items: ['securitycraft:keycard_reader'], count: 1},
                {name: 'tarjeta', kind: 'craft', items: ['^securitycraft:keycard_lv[1-5]$'], icon: 'securitycraft:keycard_lv1', count: 1}]},
            {id: 'SEG-II-03', name: 'La barrera invisible', cc: 11000, pg: 10, goals: [
                {name: 'emisores láser instalados', kind: 'place', items: ['securitycraft:laser_block'], count: 2},
                {name: 'emisores láser fabricados', kind: 'craft', items: ['securitycraft:laser_block'], count: 2}]},
            {id: 'SEG-II-04', name: 'La primera instalación protegida', cc: 11000, pg: 10, goals: [
                {name: 'alarma instalada', kind: 'place', items: ['securitycraft:alarm'], count: 1},
                {name: 'detectores instalados', kind: 'place', items: mc8Detectors, icon: 'securitycraft:portable_radar', count: 2},
                {name: 'alarma fabricada', kind: 'craft', items: ['securitycraft:alarm'], count: 1},
                {name: 'detectores fabricados', kind: 'craft', items: mc8Detectors, icon: 'securitycraft:portable_radar', count: 2}]}
        ]},
        {name: 'III', bonus: {cc: 17000, pg: 15}, challenges: [
            {id: 'SEG-III-01', name: 'Central de videovigilancia', cc: 16000, pg: 15, goals: [
                {name: 'cámaras instaladas', kind: 'place', items: ['securitycraft:security_camera'], count: 4},
                {name: 'monitor fabricado', kind: 'craft', items: ['securitycraft:camera_monitor'], count: 1},
                {name: 'cámaras fabricadas', kind: 'craft', items: ['securitycraft:security_camera'], count: 4}]},
            {id: 'SEG-III-02', name: 'Nada pasa inadvertido', cc: 16000, pg: 15, goals: [
                {name: 'detectores instalados', kind: 'place', items: mc8Detectors, icon: 'securitycraft:block_change_detector', count: 4},
                {name: 'detectores fabricados', kind: 'craft', items: mc8Detectors, icon: 'securitycraft:block_change_detector', count: 4}]},
            {id: 'SEG-III-03', name: 'Inspección de seguridad', cc: 16000, pg: 15, goals: [
                {name: 'Inventory Scanner instalado', kind: 'place', items: ['securitycraft:inventory_scanner'], count: 1},
                {name: 'Inventory Scanner fabricado', kind: 'craft', items: ['securitycraft:inventory_scanner'], count: 1}]},
            {id: 'SEG-III-04', name: 'Especialista en módulos', cc: 20000, pg: 21, goals: [
                {name: 'módulos distintos', kind: 'craft', each: 1, items: ['^securitycraft:.+_module$'], group: '^securitycraft:(.+)$',
                    icon: 'securitycraft:whitelist_module', count: 4}]}
        ]},
        {name: 'IV', bonus: {cc: 24040, pg: 20}, challenges: [
            {id: 'SEG-IV-01', name: 'Autenticación de alto nivel', cc: 24880, pg: 20, goals: [
                {name: 'Retinal Scanners instalados', kind: 'place', items: ['securitycraft:retinal_scanner'], count: 2},
                {name: 'Retinal Scanners fabricados', kind: 'craft', items: ['securitycraft:retinal_scanner'], count: 2}]},
            {id: 'SEG-IV-02', name: 'Protocolo de emergencia', cc: 24880, pg: 20, goals: [
                {name: 'Sonic Security System instalado', kind: 'place', items: ['securitycraft:sonic_security_system'], count: 1},
                {name: 'dispositivos compatibles instalados', kind: 'place', items: mc8Access, icon: 'securitycraft:keypad', count: 2},
                {name: 'Sonic Security System fabricado', kind: 'craft', items: ['securitycraft:sonic_security_system'], count: 1}]},
            {id: 'SEG-IV-03', name: 'La defensa automatizada', cc: 31100, pg: 28, goals: [
                {name: 'alarmas instaladas', kind: 'place', items: ['securitycraft:alarm'], count: 4},
                {name: 'sensores instalados', kind: 'place', items: mc8Detectors, icon: 'securitycraft:motion_activated_light', count: 4},
                {name: 'repetidores fabricados', kind: 'craft', items: ['minecraft:repeater'], count: 8},
                {name: 'alarmas fabricadas', kind: 'craft', items: ['securitycraft:alarm'], count: 4},
                {name: 'sensores fabricados', kind: 'craft', items: mc8Detectors, icon: 'securitycraft:motion_activated_light', count: 4}]},
            {id: 'SEG-IV-04', name: 'La fortaleza inexpugnable', cc: 31100, pg: 28, goals: [
                {name: 'posiciones reforzadas en pie', kind: 'place', items: ['^securitycraft:reinforced_'], icon: 'securitycraft:reinforced_stone_bricks', count: 128},
                {name: 'cámaras en pie', kind: 'place', items: ['securitycraft:security_camera'], count: 4},
                {name: 'accesos en pie', kind: 'place', items: mc8Access, icon: 'securitycraft:keycard_reader', count: 2},
                {name: 'escáner en pie', kind: 'place', items: ['securitycraft:inventory_scanner'], count: 1},
                {name: 'alarma en pie', kind: 'place', items: ['securitycraft:alarm'], count: 1}]}
        ]}
    ]},
    NOC: {number: 9, name: 'Señor de la Noche', mastery: {cc: 21750, pg: 40}, singleRoute: true,
        routes: {A: 'Vampiro', B: 'Cazador'}, levels: [
        {name: 'I', bonus: {cc: 4040, pg: 5}, challenges: [
            {id: 'NOC-I-01', name: 'La elección del destino', cc: 3420, pg: 3, goals: [
                {name: 'A · convertirse en vampiro', route: 'A', kind: 'done', advancement: 'vampirism:vampire/become_vampire', icon: 'vampirism:vampire_fang', count: 1},
                {name: 'B · convertirse en cazador', route: 'B', kind: 'done', advancement: 'vampirism:hunter/become_hunter', icon: 'vampirism:hunter_intel_0', count: 1}]},
            {id: 'NOC-I-02', name: 'Los primeros recursos', cc: 3420, pg: 3, goals: [
                {name: 'A · botellas de sangre', route: 'A', kind: 'hold', items: ['vampirism:blood_bottle'], count: 5},
                {name: 'B · ajos cosechados', route: 'B', kind: 'event', on: 'harvest', ids: ['vampirism:garlic'], icon: 'vampirism:garlic', count: 8}]},
            {id: 'NOC-I-03', name: 'El bosque maldito', cc: 4560, pg: 5, goals: [
                {name: 'bosque de vampiros', kind: 'done', advancement: 'vampirism:main/vampire_forest', icon: 'vampirism:vampire_orchid', count: 1}]},
            {id: 'NOC-I-04', name: 'El despertar del poder', cc: 4560, pg: 5, goals: [
                {name: 'nivel de facción', kind: 'stat', stat: 'vampirism_level', icon: 'minecraft:experience_bottle', count: 2}]}
        ]},
        {name: 'II', bonus: {cc: 10000, pg: 10}, challenges: [
            {id: 'NOC-II-01', name: 'La primera ascensión', cc: 10000, pg: 10, goals: [
                {name: 'nivel de facción', kind: 'stat', stat: 'vampirism_level', icon: 'minecraft:experience_bottle', count: 4}]},
            {id: 'NOC-II-02', name: 'El refugio nocturno', cc: 10000, pg: 10, goals: [
                {name: 'A · ataúd', route: 'A', kind: 'craft', items: ['^vampirism:coffin_'], icon: 'vampirism:coffin_red', count: 1},
                {name: 'B · mesa de investigación de cazador', route: 'B', kind: 'craft', items: ['vampirism:hunter_table'], count: 1}]},
            {id: 'NOC-II-03', name: 'Enemigos naturales', cc: 10000, pg: 10, goals: [
                {name: 'A · cazadores derrotados', route: 'A', kind: 'kill', mobs: mc8Hunters, icon: 'vampirism:hunter_axe_normal', count: 10},
                {name: 'B · vampiros derrotados', route: 'B', kind: 'kill', mobs: mc8Vampires, icon: 'vampirism:vampire_fang', count: 10}]},
            {id: 'NOC-II-04', name: 'Nuevos poderes', cc: 10000, pg: 10, goals: [
                {name: 'habilidades desbloqueadas', kind: 'stat', stat: 'vampirism_skills', gain: true, icon: 'vampirism:vampire_book', count: 3}]}
        ]},
        {name: 'III', bonus: {cc: 16080, pg: 15}, needs: ['A:MAG-II|B:LCH-II'], challenges: [
            {id: 'NOC-III-01', name: 'La gran evolución', cc: 18800, pg: 21, goals: [
                {name: 'nivel de facción', kind: 'stat', stat: 'vampirism_level', icon: 'minecraft:experience_bottle', count: 8}]},
            {id: 'NOC-III-02', name: 'La fuente del poder', cc: 15040, pg: 15, goals: [
                {name: 'A · Altar of Infusion', route: 'A', kind: 'craft', items: ['vampirism:altar_infusion'], count: 1},
                {name: 'B · mesa de armas de cazador', route: 'B', kind: 'craft', items: ['vampirism:weapon_table'], count: 1},
                {name: 'A · Altar of Infusion instalado', route: 'A', kind: 'place', items: ['vampirism:altar_infusion'], count: 1},
                {name: 'A · pilar del altar instalado', route: 'A', kind: 'place', items: ['vampirism:altar_pillar'], count: 1},
                {name: 'A · punta del altar instalada', route: 'A', kind: 'place', items: ['vampirism:altar_tip'], count: 1},
                {name: 'B · mesa de armas instalada', route: 'B', kind: 'place', items: ['vampirism:weapon_table'], count: 1}]},
            {id: 'NOC-III-03', name: 'El armamento nocturno', cc: 15040, pg: 15, goals: [
                {name: 'A · arma vampírica avanzada', route: 'A', kind: 'hold', items: ['^vampirism:heart_(seeker|striker)_(enhanced|ultimate)$'],
                    icon: 'vampirism:heart_seeker_enhanced', count: 1},
                {name: 'B · arma de cazador avanzada', route: 'B', kind: 'hold', icon: 'vampirism:hunter_axe_enhanced', count: 1,
                    items: ['^vampirism:(hunter_axe_(enhanced|ultimate)|enhanced_(crossbow|double_crossbow|tech_crossbow))$']}]},
            {id: 'NOC-III-04', name: 'La guerra de las sombras', cc: 15040, pg: 15, goals: [
                {name: 'A · cazadores derrotados', route: 'A', kind: 'kill', mobs: mc8Hunters, icon: 'vampirism:hunter_axe_normal', count: 20},
                {name: 'B · vampiros derrotados', route: 'B', kind: 'kill', mobs: mc8Vampires, icon: 'vampirism:vampire_fang', count: 20}]}
        ]},
        {name: 'IV', bonus: {cc: 21790, pg: 20}, challenges: [
            {id: 'NOC-IV-01', name: 'El dominio de las habilidades', cc: 21360, pg: 20, goals: [
                {name: 'habilidades desbloqueadas', kind: 'stat', stat: 'vampirism_skills', gain: true, icon: 'vampirism:vampire_book', count: 8}]},
            {id: 'NOC-IV-02', name: 'La élite nocturna', cc: 26700, pg: 28, goals: [
                {name: 'A · cazadores avanzados', route: 'A', kind: 'kill', mobs: ['vampirism:advanced_hunter', 'vampirism:advanced_hunter_imob'],
                    icon: 'vampirism:hunter_axe_ultimate', count: 5},
                {name: 'B · vampiros avanzados', route: 'B', kind: 'kill', mobs: ['vampirism:advanced_vampire', 'vampirism:advanced_vampire_imob'],
                    icon: 'vampirism:pure_blood_0', count: 5}]},
            {id: 'NOC-IV-03', name: 'La conquista territorial', cc: 26700, pg: 28, goals: [
                {name: 'A · cazadores derrotados', route: 'A', kind: 'kill', mobs: mc8Hunters, icon: 'vampirism:hunter_axe_normal', count: 30},
                {name: 'A · cazadores derrotados en una aldea', route: 'A', kind: 'kill', village: true, mobs: mc8Hunters, icon: 'minecraft:bell', count: 10},
                {name: 'B · vampiros derrotados', route: 'B', kind: 'kill', mobs: mc8Vampires, icon: 'vampirism:vampire_fang', count: 30},
                {name: 'B · vampiros derrotados en una aldea', route: 'B', kind: 'kill', village: true, mobs: mc8Vampires, icon: 'minecraft:bell', count: 10}]},
            {id: 'NOC-IV-04', name: 'La ascensión definitiva', cc: 26700, pg: 28, goals: [
                {name: 'nivel de facción', kind: 'stat', stat: 'vampirism_level', icon: 'minecraft:nether_star', count: 14}]}
        ]}
    ]},
    DIM: {number: 10, name: 'Cazador de Jefes Dimensionales', mastery: {cc: 28500, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 6030, pg: 5}, challenges: [
            {id: 'DIM-I-01', name: 'Más allá del mundo conocido', cc: 5640, pg: 5, goals: [
                {name: 'entrar al Aether', kind: 'done', advancement: 'aether:enter_aether', icon: 'aether:aether_portal_frame', count: 1},
                {name: 'espada de Skyroot', kind: 'craft', items: ['aether:skyroot_sword'], count: 1}]},
            {id: 'DIM-I-02', name: 'El guardián de bronce', cc: 5640, pg: 5, goals: [
                {name: 'Slider', kind: 'kill', assist: true, mobs: ['aether:slider'], icon: 'aether:bronze_dungeon_key', count: 1}]},
            {id: 'DIM-I-03', name: 'La reina de los cielos', cc: 7050, pg: 7, goals: [
                {name: 'Valkyrie Queen', kind: 'kill', assist: true, mobs: ['aether:valkyrie_queen'], icon: 'aether:silver_dungeon_key', count: 1}]},
            {id: 'DIM-I-04', name: 'El guardián olvidado', cc: 5640, pg: 5, goals: [
                {name: 'Guardián Anciano', kind: 'kill', assist: true, mobs: ['minecraft:elder_guardian'], icon: 'minecraft:prismarine_crystals', count: 1}]}
        ]},
        {name: 'II', bonus: {cc: 13160, pg: 10}, challenges: [
            {id: 'DIM-II-01', name: 'El señor del sol', cc: 14400, pg: 14, goals: [
                {name: 'Sun Spirit', kind: 'kill', assist: true, mobs: ['aether:sun_spirit'], icon: 'aether:gold_dungeon_key', count: 1}]},
            {id: 'DIM-II-02', name: 'La fortaleza infernal', cc: 11520, pg: 10, goals: [
                {name: 'blazes', kind: 'kill', mobs: ['minecraft:blaze'], dims: ['minecraft:the_nether'], count: 15},
                {name: 'esqueletos del Wither', kind: 'kill', mobs: ['minecraft:wither_skeleton'], dims: ['minecraft:the_nether'], count: 10}]},
            {id: 'DIM-II-03', name: 'La furia de los cielos', cc: 11520, pg: 10, goals: [
                {name: 'hostiles del Aether', kind: 'kill', icon: 'aether:blue_aercloud', count: 20, mobs: mc8AetherMobs()},
                {name: 'tipos distintos', kind: 'kill', each: 1, by: 'type', icon: 'aether:aechor_petal', count: 3, mobs: mc8AetherMobs()}]},
            {id: 'DIM-II-04', name: 'Una segunda oportunidad', cc: 14400, pg: 14, goals: [
                {name: 'segundo jefe de los niveles I y II', kind: 'kill', assist: true, icon: 'aether:bronze_dungeon_key', count: 1,
                    mobs: ['aether:slider', 'aether:valkyrie_queen', 'aether:sun_spirit', 'minecraft:elder_guardian'],
                    other: ['DIM-I-02', 'DIM-I-03', 'DIM-I-04', 'DIM-II-01']}]}
        ]},
        {name: 'III', bonus: {cc: 21020, pg: 15}, needs: ['LCH-III'], challenges: [
            {id: 'DIM-III-01', name: 'El guardián de las profundidades', cc: 19760, pg: 15, goals: [
                {name: 'Warden', kind: 'kill', assist: true, mobs: ['minecraft:warden'], icon: 'minecraft:sculk_shrieker', count: 1}]},
            {id: 'DIM-III-02', name: 'El reino de las sombras', cc: 19760, pg: 15, goals: [
                {name: 'entrar al Otherside', kind: 'done', advancement: 'deeperdarker:main/enter_otherside', icon: 'deeperdarker:heart_of_the_deep', count: 1},
                {name: 'nativos del Otherside', kind: 'kill', dims: ['deeperdarker:otherside'], icon: 'deeperdarker:soul_dust', count: 15, mobs: mc8OthersideMobs()},
                {name: 'tipos distintos', kind: 'kill', each: 1, by: 'type', dims: ['deeperdarker:otherside'], icon: 'deeperdarker:sculk_bone', count: 3,
                    mobs: mc8OthersideMobs()}]},
            {id: 'DIM-III-03', name: 'El regreso de la oscuridad', cc: 24700, pg: 21, goals: [
                {name: 'Wither', kind: 'kill', assist: true, mobs: ['minecraft:wither'], icon: 'minecraft:wither_skeleton_skull', count: 1}]},
            {id: 'DIM-III-04', name: 'Dominio del arsenal dimensional', cc: 19760, pg: 15, goals: [
                {name: 'equipos avanzados distintos', kind: 'hold', each: 1, group: '^(.+)$', icon: 'aether:gravitite_sword', count: 3, items: mc8WorldGear()},
                {name: 'dimensiones de origen', kind: 'hold', each: 1, group: '^(aether|minecraft|deeperdarker):', icon: 'minecraft:netherite_sword', count: 2,
                    items: mc8WorldGear()}]}
        ]},
        {name: 'IV', bonus: {cc: 28660, pg: 20}, challenges: [
            {id: 'DIM-IV-01', name: 'El fin de una era', cc: 29520, pg: 20, goals: [
                {name: 'Ender Dragon', kind: 'kill', assist: true, mobs: ['minecraft:ender_dragon'], icon: 'minecraft:dragon_head', count: 1}]},
            {id: 'DIM-IV-02', name: 'La criatura de las sombras', cc: 29520, pg: 20, goals: [
                {name: 'Stalkers', kind: 'kill', mobs: ['deeperdarker:stalker'], icon: 'deeperdarker:soul_crystal', count: 3}]},
            {id: 'DIM-IV-03', name: 'El renacimiento del dragón', cc: 36900, pg: 28, goals: [
                {name: 'Ender Dragon resucitado', kind: 'kill', assist: true, mobs: ['minecraft:ender_dragon'], other: ['DIM-IV-01'],
                    icon: 'minecraft:end_crystal', count: 1}]},
            {id: 'DIM-IV-04', name: 'La cacería definitiva', cc: 36900, pg: 28, goals: [
                {name: 'tipos de jefe', kind: 'kill', assist: true, each: 1, by: 'type', afterLevel: 'III', mobs: mc8Bosses,
                    icon: 'minecraft:wither_skeleton_skull', count: 4},
                {name: 'dimensiones distintas', kind: 'kill', assist: true, each: 1, by: 'dim', afterLevel: 'III', mobs: mc8Bosses,
                    icon: 'minecraft:end_portal_frame', count: 3}]}
        ]}
    ]},
    VID: {number: 11, name: 'Vida, Sociedad y Familia', mastery: {cc: 17250, pg: 40}, routes: {A: 'familia', B: 'comunidad'}, levels: [
        {name: 'I', bonus: {cc: 3100, pg: 5}, challenges: [
            {id: 'VID-I-01', name: 'Los primeros vecinos', cc: 3400, pg: 5, goals: [
                {name: 'aldeanos con los que hablaste', kind: 'event', on: 'talk', each: 1, by: 'villager', icon: 'minecraft:emerald', count: 10}]},
            {id: 'VID-I-02', name: 'Una buena impresión', cc: 2550, pg: 3, goals: [
                {name: 'aldeano con 10 corazones', kind: 'event', on: 'hearts', max: true, each: 10, by: 'villager', icon: 'minecraft:poppy', count: 1}]},
            {id: 'VID-I-03', name: 'El pequeño comerciante', cc: 2550, pg: 3, goals: [
                {name: 'intercambios', kind: 'event', on: 'trade', icon: 'minecraft:emerald', count: 10}]},
            {id: 'VID-I-04', name: 'Mi lugar en el mundo', cc: 3400, pg: 5, goals: [
                {name: 'vivienda registrada', kind: 'build', types: mc8Houses, icon: 'mca:blueprint', count: 1}]}
        ]},
        {name: 'II', bonus: {cc: 8000, pg: 10}, challenges: [
            {id: 'VID-II-01', name: 'Amigos de confianza', cc: 8000, pg: 10, goals: [
                {name: 'aldeanos con 25 corazones', kind: 'event', on: 'hearts', max: true, each: 25, by: 'villager', icon: 'minecraft:poppy', count: 3}]},
            {id: 'VID-II-02', name: 'Comercio especializado', cc: 8000, pg: 10, goals: [
                {name: 'intercambios', kind: 'event', on: 'trade', icon: 'minecraft:emerald', count: 30},
                {name: 'profesiones distintas', kind: 'event', on: 'trade', each: 1, by: 'profession', icon: 'minecraft:lectern', count: 3}]},
            {id: 'VID-II-03', name: 'Una comunidad próspera', cc: 8000, pg: 10, goals: [
                {name: 'viviendas nuevas registradas', kind: 'build', types: mc8Houses, icon: 'mca:blueprint', count: 3}]},
            {id: 'VID-II-04', name: 'El ciudadano ejemplar', cc: 8000, pg: 10, goals: [
                {name: 'rango de Merchant', kind: 'done', advancement: 'mca:merchant', icon: 'minecraft:emerald_block', count: 1}]}
        ]},
        {name: 'III', bonus: {cc: 12060, pg: 15}, challenges: [
            {id: 'VID-III-01', name: 'Un pueblo que crece', cc: 11280, pg: 15, goals: [
                {name: 'edificios nuevos registrados', kind: 'build', icon: 'minecraft:bricks', count: 5}]},
            {id: 'VID-III-02', name: 'El gran comerciante', cc: 11280, pg: 15, goals: [
                {name: 'intercambios', kind: 'event', on: 'trade', icon: 'minecraft:emerald', count: 75},
                {name: 'aldeanos distintos', kind: 'event', on: 'trade', each: 1, by: 'villager', icon: 'minecraft:villager_spawn_egg', count: 5}]},
            {id: 'VID-III-03', name: 'Lazos que perduran', cc: 11280, pg: 15, goals: [
                {name: 'A · boda', route: 'A', kind: 'done', advancement: 'mca:marriage', icon: 'mca:wedding_ring', count: 1},
                {name: 'B · aldeanos con 100 corazones', route: 'B', kind: 'event', on: 'hearts', max: true, each: 100, by: 'villager',
                    icon: 'minecraft:rose_bush', count: 3}]},
            {id: 'VID-III-04', name: 'La nobleza del reino', cc: 14100, pg: 21, goals: [
                {name: 'rango de Noble', kind: 'done', advancement: 'mca:noble', icon: 'minecraft:gold_block', count: 1}]}
        ]},
        {name: 'IV', bonus: {cc: 17290, pg: 20}, challenges: [
            {id: 'VID-IV-01', name: 'Ciudad del conocimiento', cc: 22350, pg: 28, goals: [
                {name: 'biblioteca registrada', kind: 'build', types: ['library'], icon: 'minecraft:bookshelf', count: 1},
                {name: 'armería registrada', kind: 'build', types: ['armory'], icon: 'minecraft:armor_stand', count: 1}]},
            {id: 'VID-IV-02', name: 'Una sociedad unida', cc: 17880, pg: 20, goals: [
                {name: 'aldeanos con 10 intercambios', kind: 'event', on: 'trade', each: 10, by: 'villager', icon: 'minecraft:emerald_block', count: 10}]},
            {id: 'VID-IV-03', name: 'La siguiente generación', cc: 17880, pg: 20, goals: [
                {name: 'A · hijo criado hasta adulto', route: 'A', kind: 'done', advancement: 'mca:grow_adult', icon: 'mca:baby_boy', count: 1},
                {name: 'B · viviendas ocupadas', route: 'B', kind: 'build', types: mc8Houses, occupied: true, icon: 'minecraft:red_bed', count: 3}]},
            {id: 'VID-IV-04', name: 'El líder del pueblo', cc: 22350, pg: 28, goals: [
                {name: 'rango de Mayor', kind: 'done', advancement: 'mca:mayor', icon: 'minecraft:bell', count: 1}]}
        ]}
    ]}
})

function mc8AetherMobs() {
    return ['aether:zephyr', 'aether:aechor_plant', 'aether:cockatrice', 'aether:whirlwind', 'aether:evil_whirlwind', 'aether:sentry',
        'aether:mimic', 'aether:valkyrie', 'aether:fire_minion']
}

function mc8OthersideMobs() {
    return ['deeperdarker:shattered', 'deeperdarker:sculk_snapper', 'deeperdarker:sculk_leech', 'deeperdarker:angler_fish',
        'deeperdarker:sculk_centipede', 'deeperdarker:shriek_worm', 'deeperdarker:sludge']
}

function mc8WorldGear() {
    let parts = 'sword|axe|pickaxe|shovel|hoe|helmet|chestplate|leggings|boots'
    return ['^aether:(gravitite|valkyrie|phoenix|obsidian|neptune)_(' + parts + '|gloves|lance)$', '^minecraft:netherite_(' + parts + ')$',
        '^deeperdarker:(resonarium|warden)_(' + parts + ')$']
}
