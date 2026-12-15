// Catálogo de libros de maestría. Premios: F4-D02 §2. Exploración e Ingeniería: F4-D03 §§2 y 5.
// Lucha y Construcción: cierres de las maestrías 02 y 03 recuperados por el fundador (docs/F5_Libros.md).
//
// biomes: un objetivo por nombre. places: un objetivo por lugar de mc8Places. repeat: lugares distintos exigidos.
// goals: objetivos con cantidad. Tipos:
//   craft  fabricación personal, según la estadística del servidor desde la activación.
//   hold   cantidad reunida en el inventario, descontando lo que ya tenía al activar.
//   place  bloques instalados por el jugador que siguen en su sitio. distinct: de tipos diferentes.
//   kill   bajas propias. dims limita la dimensión. arrow: criatura hostil con flecha propia.
//   done   avance del juego obtenido después de activar.
// items admite ID, #etiqueta y expresión que empieza por ^. each: unidades por grupo. group: expresión que separa los grupos.
// pending: motivo por el que un desafío no puede completarse todavía.
let mc8Books = {
    EXP: {number: 1, name: 'Exploración y Aventura', mastery: {cc: 16500, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 3100, pg: 5}, challenges: [
            {id: 'EXP-I-01', name: 'Primeros pasos', cc: 2550, pg: 3, biomes: {
                llanura: ['plains', 'sunflower_plains'],
                bosque: ['forest', 'flower_forest'],
                'río': ['river', 'frozen_river']}},
            {id: 'EXP-I-02', name: 'El encuentro con la civilización', cc: 3400, pg: 5, places: ['aldea'], repeat: 2},
            {id: 'EXP-I-03', name: 'Más allá de la costa', cc: 2550, pg: 3, biomes: {
                playa: ['beach', 'snowy_beach'],
                'océano': ['ocean', 'deep_ocean', 'warm_ocean', 'lukewarm_ocean', 'deep_lukewarm_ocean',
                    'cold_ocean', 'deep_cold_ocean', 'frozen_ocean', 'deep_frozen_ocean']}},
            {id: 'EXP-I-04', name: 'Los bosques del reino', cc: 3400, pg: 5, biomes: {
                taiga: ['taiga', 'old_growth_pine_taiga', 'old_growth_spruce_taiga'],
                abedules: ['birch_forest', 'old_growth_birch_forest']}}
        ]},
        {name: 'II', bonus: {cc: 8050, pg: 10}, challenges: [
            {id: 'EXP-II-01', name: 'El calor del desierto', cc: 8520, pg: 10, biomes: {
                desierto: ['desert'],
                sabana: ['savanna', 'savanna_plateau', 'windswept_savanna']}},
            {id: 'EXP-II-02', name: 'Tierras congeladas', cc: 8520, pg: 10, biomes: {
                'llanura nevada': ['snowy_plains', 'ice_spikes'],
                'taiga nevada': ['snowy_taiga']}},
            {id: 'EXP-II-03', name: 'Vestigios de otro mundo', cc: 6390, pg: 6, places: ['portal en ruinas']},
            {id: 'EXP-II-04', name: 'El naufragio perdido', cc: 8520, pg: 10, places: ['naufragio']}
        ]},
        {name: 'III', bonus: {cc: 13160, pg: 15}, challenges: [
            {id: 'EXP-III-01', name: 'Corazón de la jungla', cc: 11520, pg: 15, biomes: {
                jungla: ['jungle', 'sparse_jungle'],
                'jungla de bambú': ['bamboo_jungle']}},
            {id: 'EXP-III-02', name: 'Conquistador de las alturas', cc: 14400, pg: 21, biomes: {
                'arboleda de montaña': ['grove'],
                cima: ['jagged_peaks', 'frozen_peaks']}},
            {id: 'EXP-III-03', name: 'Secretos bajo la arena', cc: 14400, pg: 21, places: ['pirámide'], repeat: 2},
            {id: 'EXP-III-04', name: 'El mundo subterráneo', cc: 11520, pg: 15, biomes: {
                'cueva frondosa': ['lush_caves'],
                'cueva de espeleotemas': ['dripstone_caves']}}
        ]},
        {name: 'IV', bonus: {cc: 16550, pg: 20}, challenges: [
            {id: 'EXP-IV-01', name: 'La isla imposible', cc: 20250, pg: 28, biomes: {
                'campos de champiñones': ['mushroom_fields']}},
            {id: 'EXP-IV-02', name: 'El silencio del abismo', cc: 20250, pg: 28, biomes: {
                'Deep Dark': ['deep_dark']}, places: ['ciudad antigua']},
            {id: 'EXP-IV-03', name: 'El templo de las profundidades', cc: 20250, pg: 28, places: ['monumento oceánico']},
            {id: 'EXP-IV-04', name: 'El último secreto del mundo', cc: 16200, pg: 20, places: ['stronghold']}
        ]}
    ]},
    LCH: {number: 2, name: 'Lucha, Cacería y Jefes', mastery: {cc: 22500, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 4000, pg: 5}, challenges: [
            {id: 'LCH-I-01', name: 'Preparado para la batalla', cc: 4000, pg: 5, goals: [
                {name: 'espada de hierro', kind: 'craft', items: ['minecraft:iron_sword'], count: 1},
                {name: 'escudo', kind: 'craft', items: ['minecraft:shield'], count: 1},
                {name: 'arco', kind: 'craft', items: ['minecraft:bow'], count: 1}]},
            {id: 'LCH-I-02', name: 'La amenaza de los muertos', cc: 4000, pg: 5, goals: [
                {name: 'zombis', kind: 'kill', mobs: ['minecraft:zombie', 'minecraft:husk', 'minecraft:zombie_villager'], count: 30},
                {name: 'esqueletos', kind: 'kill', mobs: ['minecraft:skeleton', 'minecraft:stray', 'minecraft:bogged'], count: 15}]},
            {id: 'LCH-I-03', name: 'Cazador de la noche', cc: 4000, pg: 5, goals: [
                {name: 'creepers', kind: 'kill', mobs: ['minecraft:creeper'], count: 25},
                {name: 'arañas', kind: 'kill', mobs: ['minecraft:spider'], count: 20}]},
            {id: 'LCH-I-04', name: 'El primer arquero', cc: 4000, pg: 5, goals: [
                {name: 'hostiles con flechas', kind: 'kill', arrow: true, mobs: ['minecraft:zombie'], icon: 'minecraft:arrow', count: 25}]}
        ]},
        {name: 'II', bonus: {cc: 10000, pg: 10}, challenges: [
            {id: 'LCH-II-01', name: 'La armadura del guerrero', cc: 10000, pg: 10, goals: [
                {name: 'espada de diamante', kind: 'craft', items: ['minecraft:diamond_sword'], count: 1},
                {name: 'piezas distintas de armadura de hierro', kind: 'craft', each: 1, count: 2, icon: 'minecraft:iron_chestplate',
                    items: ['^minecraft:iron_(helmet|chestplate|leggings|boots)$'], group: '^minecraft:iron_(.+)$'}]},
            {id: 'LCH-II-02', name: 'La cacería sobrenatural', cc: 10000, pg: 10, goals: [
                {name: 'enderman', kind: 'kill', mobs: ['minecraft:enderman'], dims: ['minecraft:overworld'], count: 10},
                {name: 'brujas', kind: 'kill', mobs: ['minecraft:witch'], dims: ['minecraft:overworld'], count: 10}]},
            {id: 'LCH-II-03', name: 'Protector de los aldeanos', cc: 10000, pg: 10, goals: [
                {name: 'saqueadores', kind: 'kill', mobs: ['minecraft:pillager'], count: 8},
                {name: 'vindicadores', kind: 'kill', mobs: ['minecraft:vindicator'], count: 3}]},
            {id: 'LCH-II-04', name: 'El terror de las cavernas', cc: 10000, pg: 10, goals: [
                {name: 'arañas de cueva', kind: 'kill', mobs: ['minecraft:cave_spider'], count: 10}]}
        ]},
        {name: 'III', bonus: {cc: 16160, pg: 15}, challenges: [
            {id: 'LCH-III-01', name: 'Conquistador del infierno', cc: 13440, pg: 15, goals: [
                {name: 'blazes', kind: 'kill', mobs: ['minecraft:blaze'], dims: ['minecraft:the_nether'], count: 15},
                {name: 'esqueletos del Wither', kind: 'kill', mobs: ['minecraft:wither_skeleton'], dims: ['minecraft:the_nether'], count: 15},
                {name: 'ghasts', kind: 'kill', mobs: ['minecraft:ghast'], dims: ['minecraft:the_nether'], count: 10}]},
            {id: 'LCH-III-02', name: 'Héroe de la aldea', cc: 16800, pg: 21, goals: [
                {name: 'incursión victoriosa', kind: 'done', advancement: 'minecraft:adventure/hero_of_the_village', icon: 'minecraft:bell', count: 1}]},
            {id: 'LCH-III-03', name: 'Cacería abisal', cc: 16800, pg: 21, goals: [
                {name: 'guardianes', kind: 'kill', mobs: ['minecraft:guardian'], count: 5},
                {name: 'guardián anciano', kind: 'kill', mobs: ['minecraft:elder_guardian'], count: 1}]},
            {id: 'LCH-III-04', name: 'El cazador de gigantes', cc: 16800, pg: 21, goals: [
                {name: 'gigante de Cataclysm', kind: 'kill', mobs: ['cataclysm:kobolediator', 'cataclysm:aptrgangr'], icon: 'cataclysm:kobolediator_skull', count: 1}]}
        ]},
        {name: 'IV', bonus: {cc: 22620, pg: 20}, challenges: [
            {id: 'LCH-IV-01', name: 'La caída del Wither', cc: 22080, pg: 20, goals: [
                {name: 'Wither', kind: 'kill', mobs: ['minecraft:wither'], dims: ['minecraft:overworld', 'minecraft:the_nether'], icon: 'minecraft:wither_skeleton_skull', count: 1}]},
            {id: 'LCH-IV-02', name: 'El señor de las llamas', cc: 27600, pg: 28, goals: [
                {name: 'Ignis', kind: 'kill', mobs: ['cataclysm:ignis'], icon: 'cataclysm:flame_eye', count: 1}]},
            {id: 'LCH-IV-03', name: 'La maldición del antiguo reino', cc: 27600, pg: 28, goals: [
                {name: 'Ancient Remnant', kind: 'kill', mobs: ['cataclysm:ancient_remnant'], dims: ['minecraft:overworld'], icon: 'minecraft:bone_block', count: 1}]},
            {id: 'LCH-IV-04', name: 'El coloso de la forja', cc: 27600, pg: 28, goals: [
                {name: 'Netherite Monstrosity', kind: 'kill', mobs: ['cataclysm:netherite_monstrosity'], dims: ['minecraft:the_nether'], icon: 'minecraft:netherite_block', count: 1}]}
        ]}
    ]},
    CON: {number: 3, name: 'Construcción y Decoración', mastery: {cc: 15750, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 3040, pg: 5}, challenges: [
            {id: 'CON-I-01', name: 'Los cimientos del reino', cc: 2760, pg: 3, goals: [
                {name: 'ladrillos de piedra', kind: 'craft', items: ['minecraft:stone_bricks'], count: 64},
                {name: 'tablones', kind: 'craft', items: ['#minecraft:planks'], icon: 'minecraft:oak_planks', count: 64}]},
            {id: 'CON-I-02', name: 'El taller del constructor', cc: 2760, pg: 3, goals: [
                {name: 'cortapiedras', kind: 'craft', items: ['minecraft:stonecutter'], count: 1},
                {name: 'mesa de trabajo', kind: 'craft', items: ['minecraft:crafting_table'], count: 1},
                {name: 'horno', kind: 'craft', items: ['minecraft:furnace'], count: 1}]},
            {id: 'CON-I-03', name: 'Puertas y ventanas', cc: 2760, pg: 3, goals: [
                {name: 'puertas de madera', kind: 'craft', items: ['#minecraft:wooden_doors'], icon: 'minecraft:oak_door', count: 8},
                {name: 'trampillas', kind: 'craft', items: ['#minecraft:trapdoors'], icon: 'minecraft:oak_trapdoor', count: 16},
                {name: 'paneles de vidrio', kind: 'craft', items: ['^minecraft:(.+_)?glass_pane$'], icon: 'minecraft:glass_pane', count: 32}]},
            {id: 'CON-I-04', name: 'Cercando el territorio', cc: 3680, pg: 5, goals: [
                {name: 'vallas', kind: 'craft', items: ['#minecraft:fences'], icon: 'minecraft:oak_fence', count: 32},
                {name: 'muros de piedra', kind: 'craft', items: ['#minecraft:walls'], icon: 'minecraft:cobblestone_wall', count: 16},
                {name: 'puertas de valla', kind: 'craft', items: ['#minecraft:fence_gates'], icon: 'minecraft:oak_fence_gate', count: 8}]}
        ]},
        {name: 'II', bonus: {cc: 7100, pg: 10}, challenges: [
            {id: 'CON-II-01', name: 'El artesano del color', cc: 7440, pg: 10, goals: [
                {name: 'colores de hormigón (16 de cada uno)', kind: 'hold', items: ['^minecraft:.+_concrete$'], group: '^minecraft:(.+)_concrete$',
                    each: 16, icon: 'minecraft:cyan_concrete', count: 6}]},
            {id: 'CON-II-02', name: 'El primer hogar amueblado', cc: 7440, pg: 10, goals: [
                {name: 'sillas', kind: 'hold', items: ['^refurbished_furniture:.+_chair$'], icon: 'refurbished_furniture:oak_chair', count: 4},
                {name: 'mesas', kind: 'hold', items: ['^refurbished_furniture:.+_table$'], icon: 'refurbished_furniture:oak_table', count: 2},
                {name: 'muebles de almacenamiento', kind: 'hold', items: ['^refurbished_furniture:.+_(drawer|storage_cabinet|crate)$'],
                    icon: 'refurbished_furniture:oak_drawer', count: 2}]},
            {id: 'CON-II-03', name: 'El arte de decorar', cc: 5580, pg: 6, goals: [
                {name: 'macetas', kind: 'craft', items: ['minecraft:flower_pot'], count: 16},
                {name: 'alfombras', kind: 'craft', items: ['#minecraft:wool_carpets'], icon: 'minecraft:red_carpet', count: 16},
                {name: 'estandartes', kind: 'craft', items: ['#minecraft:banners'], icon: 'minecraft:blue_banner', count: 8}]},
            {id: 'CON-II-04', name: 'El taller decorativo', cc: 7440, pg: 10, goals: [
                {name: "Carpenter's Table", kind: 'craft', items: ['chipped:carpenters_table'], count: 1},
                {name: "Mason's Table", kind: 'craft', items: ['chipped:mason_table'], count: 1},
                {name: 'Glassblower', kind: 'craft', items: ['chipped:glassblower'], count: 1}]}
        ]},
        {name: 'III', bonus: {cc: 11140, pg: 15}, challenges: [
            {id: 'CON-III-01', name: 'El arquitecto de los tejados', cc: 10320, pg: 15, goals: [
                {name: "formas de tejado de Macaw's (16 de cada una)", kind: 'hold', items: ['^mcwroofs:.+_roof$'],
                    group: '^mcwroofs:.+?_((?:upper_)?(?:lower|steep)_roof|top_roof|attic_roof|roof)$',
                    each: 16, icon: 'mcwroofs:oak_roof', count: 3}]},
            {id: 'CON-III-02', name: 'Interiorismo avanzado', cc: 10320, pg: 15, goals: [
                {name: 'sofás instalados', kind: 'place', items: ['^refurbished_furniture:.+_sofa$'], icon: 'refurbished_furniture:red_sofa', count: 2},
                {name: 'escritorios instalados', kind: 'place', items: ['^refurbished_furniture:.+_desk$'], icon: 'refurbished_furniture:oak_desk', count: 2},
                {name: 'muebles de almacenamiento instalados', kind: 'place', items: ['^refurbished_furniture:.+_(drawer|storage_cabinet|crate)$'],
                    icon: 'refurbished_furniture:oak_drawer', count: 4}]},
            {id: 'CON-III-03', name: 'La colección del cantero', cc: 10320, pg: 15, goals: [
                {name: 'variantes de piedra de Chipped (16 de cada una)', kind: 'hold', items: ['^chipped:(.+_)?stone(_.+)?$'], group: '^chipped:(.+)$',
                    each: 16, icon: 'chipped:carved_stone', count: 8}]},
            {id: 'CON-III-04', name: 'Materiales nobles', cc: 12900, pg: 21, goals: [
                {name: 'bloques de ladrillos', kind: 'hold', items: ['minecraft:bricks'], count: 64},
                {name: 'terracota vidriada', kind: 'hold', items: ['^minecraft:.+_glazed_terracotta$'], icon: 'minecraft:orange_glazed_terracotta', count: 64}]}
        ]},
        {name: 'IV', bonus: {cc: 15910, pg: 20}, challenges: [
            {id: 'CON-IV-01', name: 'El maestro de los puentes', cc: 19300, pg: 28, goals: [
                {name: 'piezas de puente de madera', kind: 'hold', icon: 'mcwbridges:oak_log_bridge_middle', count: 64,
                    items: ['^mcwbridges:.+_(log|rail|rope)_bridge(_middle|_stair)?$', '^mcwbridges:rope_.+_bridge$',
                        '^mcwbridges:((dark_|pale_)?oak|spruce|birch|jungle|acacia|cherry|mangrove|crimson|warped|(dry_)?bamboo|asian_red)_bridge(_pier|_stair)?$']},
                {name: 'piezas de puente de piedra', kind: 'hold', icon: 'mcwbridges:stone_brick_bridge', count: 32,
                    items: ['^mcwbridges:(balustrade_)?[a-z_]*(stone|brick|andesite|diorite|granite|deepslate|prismarine)[a-z_]*_bridge(_pier|_stair)?$']},
                {name: 'piezas de puente de hierro', kind: 'hold', items: ['^mcwbridges:iron_bridge(_pier|_stair)?$'], icon: 'mcwbridges:iron_bridge', count: 16}]},
            {id: 'CON-IV-02', name: 'La residencia de lujo', cc: 15440, pg: 20, goals: [
                {name: 'muebles distintos instalados', kind: 'place', distinct: true, icon: 'refurbished_furniture:television', count: 12,
                    items: ['^minecraft:.+_bed$', '^mcwfurnitures:.+$',
                        '^refurbished_furniture:(.+_)?(chair|table|desk|drawer|crate|storage_cabinet|sofa|stool|lamp|bath|basin|toilet|fridge|stove|microwave|toaster|range_hood|television|computer|ceiling_fan|ceiling_light|kitchen_sink|kitchen_cabinetry|cooler)$']},
                {name: 'mueble de dormitorio', kind: 'place', items: ['^minecraft:.+_bed$', '^mcwfurnitures:.+_wardrobe$'], icon: 'minecraft:red_bed', count: 1},
                {name: 'mueble de sala', kind: 'place', items: ['^refurbished_furniture:(.+_sofa|television)$', '^mcwfurnitures:.+_coffee_table$'],
                    icon: 'refurbished_furniture:red_sofa', count: 1},
                {name: 'mueble de cocina', kind: 'place', icon: 'refurbished_furniture:light_stove', count: 1,
                    items: ['^refurbished_furniture:.+_(stove|fridge|microwave|toaster|range_hood|kitchen_.+)$', '^mcwfurnitures:.+_(kitchen_cabinet|kitchen_sink|counter)$']},
                {name: 'mueble de baño', kind: 'place', items: ['^refurbished_furniture:.+_(toilet|bath|basin)$'], icon: 'refurbished_furniture:white_toilet', count: 1}]},
            {id: 'CON-IV-03', name: 'Arquitectura monumental', cc: 19300, pg: 28, goals: [
                {name: 'tejados normales', kind: 'hold', items: ['^mcwroofs:(?!.+_(lower|steep|top|attic)_roof$).+_roof$'], icon: 'mcwroofs:oak_roof', count: 64},
                {name: 'tejados de inclinación pronunciada', kind: 'hold', items: ['^mcwroofs:.+_steep_roof$'], icon: 'mcwroofs:oak_steep_roof', count: 32},
                {name: 'remates superiores', kind: 'hold', items: ['^mcwroofs:.+_top_roof$'], icon: 'mcwroofs:oak_top_roof', count: 32}]},
            {id: 'CON-IV-04', name: 'El maestro de los acabados', cc: 19300, pg: 28, goals: [
                {name: 'cuarzo tallado', kind: 'hold', items: ['minecraft:chiseled_quartz_block'], count: 32},
                {name: 'ladrillos de piedra negra pulida', kind: 'hold', items: ['minecraft:polished_blackstone_bricks'], count: 32},
                {name: 'cobre cortado encerado', kind: 'hold', items: ['^minecraft:waxed_(exposed_|weathered_|oxidized_)?cut_copper$'], icon: 'minecraft:waxed_cut_copper', count: 32},
                {name: 'terracota vidriada blanca', kind: 'hold', items: ['minecraft:white_glazed_terracotta'], count: 32}]}
        ]}
    ]},
    ING: {number: 4, name: 'Ingeniería y Create', mastery: {cc: 27000, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 5000, pg: 5}, challenges: [
            {id: 'ING-I-01', name: 'Los primeros componentes', cc: 5000, pg: 5, goals: [
                {name: 'aleaciones de andesita', kind: 'craft', items: ['create:andesite_alloy'], count: 32},
                {name: 'engranajes pequeños', kind: 'craft', items: ['create:cogwheel'], count: 16},
                {name: 'engranajes grandes', kind: 'craft', items: ['create:large_cogwheel'], count: 8}]},
            {id: 'ING-I-02', name: 'El taller del ingeniero', cc: 5000, pg: 5, goals: [
                {name: 'llave inglesa', kind: 'craft', items: ['create:wrench'], count: 1},
                {name: 'ejes', kind: 'craft', items: ['create:shaft'], count: 16},
                {name: 'cajas de engranajes', kind: 'craft', items: ['create:gearbox'], count: 8}]},
            {id: 'ING-I-03', name: 'Energía hidráulica', cc: 5000, pg: 5, goals: [
                {name: 'rueda hidráulica en marcha', kind: 'done', advancement: 'create:water_wheel', icon: 'create:water_wheel', count: 1}]},
            {id: 'ING-I-04', name: 'Las primeras láminas', cc: 5000, pg: 5, goals: [
                {name: 'prensa mecánica en uso', kind: 'done', advancement: 'create:mechanical_press', icon: 'create:mechanical_press', count: 1},
                {name: 'láminas de hierro', kind: 'hold', items: ['create:iron_sheet'], count: 16},
                {name: 'láminas de cobre', kind: 'hold', items: ['create:copper_sheet'], count: 16}]}
        ]},
        {name: 'II', bonus: {cc: 12000, pg: 10}, challenges: [
            {id: 'ING-II-01', name: 'La fuerza del viento', cc: 12000, pg: 10, goals: [
                {name: 'molino de viento en marcha', kind: 'done', advancement: 'create:windmill', icon: 'create:windmill_bearing', count: 1}]},
            {id: 'ING-II-02', name: 'Maestro de la transmisión', cc: 12000, pg: 10, goals: [
                {name: 'engranajes de distinto tamaño conectados', kind: 'done', advancement: 'create:shifting_gears', icon: 'create:large_cogwheel', count: 1},
                {name: 'ejes unidos con cinta', kind: 'done', advancement: 'create:belt', icon: 'create:belt_connector', count: 1}]},
            {id: 'ING-II-03', name: 'El primer molino industrial', cc: 12000, pg: 10, goals: [
                {name: 'piedra de molino en uso', kind: 'done', advancement: 'create:millstone', icon: 'create:millstone', count: 1},
                {name: 'harina de trigo', kind: 'hold', items: ['create:wheat_flour'], count: 32}]},
            {id: 'ING-II-04', name: 'El procesamiento por aire', cc: 12000, pg: 10, goals: [
                {name: 'material procesado con ventilador', kind: 'done', advancement: 'create:fan_processing', icon: 'create:encased_fan', count: 1}]}
        ]},
        {name: 'III', bonus: {cc: 19040, pg: 15}, challenges: [
            {id: 'ING-III-01', name: 'La era del latón', cc: 21100, pg: 21, goals: [
                {name: 'lingotes de latón', kind: 'hold', items: ['create:brass_ingot'], count: 64},
                {name: 'mezclador mecánico', kind: 'craft', items: ['create:mechanical_mixer'], count: 1},
                {name: 'quemador con blaze capturado', kind: 'hold', items: ['create:blaze_burner'], count: 1}]},
            {id: 'ING-III-02', name: 'La red de fluidos', cc: 16880, pg: 15, goals: [
                {name: 'tuberías de fluidos', kind: 'craft', items: ['create:fluid_pipe'], count: 32},
                {name: 'bombas mecánicas', kind: 'craft', items: ['create:mechanical_pump'], count: 2},
                {name: 'depósitos', kind: 'craft', items: ['create:fluid_tank'], count: 4}]},
            {id: 'ING-III-03', name: 'El control de la maquinaria', cc: 16880, pg: 15, goals: [
                {name: 'lectura de estrés con gafas de ingeniero', kind: 'done', advancement: 'create:stressometer', icon: 'create:stressometer', count: 1},
                {name: 'controlador de velocidad rotacional', kind: 'hold', items: ['create:rotation_speed_controller'], count: 1}]},
            {id: 'ING-III-04', name: 'El brazo industrial', cc: 21100, pg: 21, goals: [
                {name: 'brazo mecánico transportando objetos', kind: 'done', advancement: 'create:mechanical_arm', icon: 'create:mechanical_arm', count: 1}]}
        ]},
        {name: 'IV', bonus: {cc: 27030, pg: 20}, challenges: [
            {id: 'ING-IV-01', name: 'La central de vapor', cc: 33150, pg: 28, goals: [
                {name: 'motor de vapor en marcha', kind: 'done', advancement: 'create:steam_engine', icon: 'create:steam_engine', count: 1}]},
            {id: 'ING-IV-02', name: 'Fabricación industrial', cc: 33150, pg: 28, goals: [
                {name: 'fabricadores mecánicos con energía', kind: 'done', advancement: 'create:mechanical_crafter', icon: 'create:mechanical_crafter', count: 1},
                {name: 'ruedas trituradoras', kind: 'hold', items: ['create:crushing_wheel'], count: 2}]},
            {id: 'ING-IV-03', name: 'El dominio de la trituración', cc: 26520, pg: 20, goals: [
                {name: 'trituradoras a velocidad máxima', kind: 'done', advancement: 'create:crusher_maxed_0000', icon: 'create:crushing_wheel', count: 1}]},
            {id: 'ING-IV-04', name: 'La gran fábrica automatizada', cc: 33150, pg: 28, goals: [
                {name: 'brazo con 10 salidas o más', kind: 'done', advancement: 'create:arm_many_targets', icon: 'create:mechanical_arm', count: 1}]}
        ]}
    ]}
}


// Estructuras naturales de cada lugar. Con # es una etiqueta: las aldeas incluyen las que añaden los mods.
// Los portales excluyen la variante del Nether.
let mc8Places = {
    aldea: ['#minecraft:village'],
    'portal en ruinas': ['minecraft:ruined_portal', 'minecraft:ruined_portal_desert', 'minecraft:ruined_portal_jungle',
        'minecraft:ruined_portal_mountain', 'minecraft:ruined_portal_ocean', 'minecraft:ruined_portal_swamp'],
    naufragio: ['#minecraft:shipwreck'],
    'pirámide': ['minecraft:desert_pyramid'],
    'ciudad antigua': ['minecraft:ancient_city'],
    'monumento oceánico': ['minecraft:monument'],
    stronghold: ['minecraft:stronghold']
}
