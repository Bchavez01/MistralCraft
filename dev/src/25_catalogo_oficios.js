// Cinco libros del documento v0.4 (15 de diciembre de 2026): Caza, Minería, Agricultura, Gastronomía y Herrería.
// Cantidades, premios y dependencias son los del documento. Las listas salen de los mods instalados (docs/F5_Matriz_Maestrias.md).
//
// Hechos nuevos de event:
//   mine    mena, piedra o pizarra extraída que nadie había colocado (25_procedencia.js). by: 'mineral' junta las variantes.
//   harvest by: 'crop' junta los bloques de una misma planta. Calabazas y similares cuentan unidas a su tallo.
//   breed   nacimiento atribuido al jugador. by: 'species'.
//   eat     alimento terminado de comer. enchant: mesa de encantamientos. repair: durabilidad recuperada en el yunque.
//   trim    patrón de adorno aplicado en la mesa de herrería.
// Opciones nuevas de kill: wild (no cuentan los domados con dueño) y bow (proyectil disparado con arco o ballesta).

function mc8Flat(table) {
    return Object.keys(table).reduce((all, key) => all.concat(table[key]), [])
}

// {bloque: grupo}
function mc8Reverse(table) {
    let found = {}
    for (let key in table) table[key].forEach(id => { found[id] = key })
    return found
}

// Fauna. Ninguna criatura de estas listas figura en el libro de Lucha.
let mc8Boars = ['undergarden:brute', 'minecraft:hoglin']
let mc8WaterFauna = ['minecraft:cod', 'minecraft:salmon', 'minecraft:tropical_fish', 'minecraft:pufferfish', 'minecraft:squid',
    'minecraft:glow_squid', 'minecraft:dolphin', 'minecraft:turtle', 'minecraft:axolotl', 'undergarden:gwibling', 'undergarden:gwib',
    'deeperdarker:angler_fish', 'biomeswevegone:man_o_war', 'cataclysm:lionfish']
let mc8ModFauna = ['hexerei:crow', 'hexerei:owl', 'biomeswevegone:man_o_war', 'biomeswevegone:oddion', 'aether:aerbunny', 'aether:flying_cow',
    'aether:phyg', 'aether:sheepuff', 'aether:moa', 'aether:aerwhale', 'undergarden:mog', 'undergarden:smog_mog', 'undergarden:scintling',
    'undergarden:gloomper', 'undergarden:dweller', 'undergarden:greater_dweller', 'undergarden:gwibling', 'ad_astra:glacian_ram',
    'deeperdarker:angler_fish', 'deeperdarker:sculk_snapper']
let mc8Predators = ['ars_nouveau:wilden_hunter', 'ars_nouveau:wilden_stalker', 'ars_nouveau:wilden_guardian', 'irons_spellbooks:ice_spider',
    'undergarden:brute', 'undergarden:gwib', 'aether:cockatrice', 'ad_astra:martian_raptor', 'deeperdarker:sculk_centipede', 'deeperdarker:sculk_snapper']
let mc8ColdFauna = ['minecraft:polar_bear', 'minecraft:goat', 'irons_spellbooks:ice_spider', 'ad_astra:glacian_ram']
let mc8JungleFauna = ['minecraft:parrot', 'minecraft:ocelot', 'minecraft:panda']
let mc8Dangerous = ['minecraft:hoglin', 'undergarden:brute', 'undergarden:greater_dweller', 'ars_nouveau:wilden_guardian', 'ars_nouveau:wilden_boss',
    'irons_spellbooks:ice_spider', 'ad_astra:mogler', 'aether:cockatrice', 'deeperdarker:sculk_centipede', 'cataclysm:amethyst_crab']
let mc8RareFauna = ['minecraft:mooshroom', 'minecraft:panda', 'minecraft:sniffer', 'biomeswevegone:man_o_war', 'aether:aerwhale',
    'undergarden:smog_mog', 'ad_astra:glacian_ram', 'ars_nouveau:wilden_boss', 'cataclysm:amethyst_crab']
let mc8Fauna = ['minecraft:cow', 'minecraft:pig', 'minecraft:chicken', 'minecraft:sheep', 'minecraft:rabbit', 'minecraft:goat', 'minecraft:fox',
    'minecraft:wolf', 'minecraft:polar_bear', 'minecraft:frog', 'minecraft:bee', 'minecraft:bat', 'minecraft:horse', 'minecraft:donkey',
    'minecraft:llama', 'minecraft:camel', 'minecraft:armadillo', 'minecraft:strider']
    .concat(mc8Boars, mc8WaterFauna, mc8ModFauna, mc8Predators, mc8ColdFauna, mc8JungleFauna, mc8Dangerous, mc8RareFauna)
    .filter((id, index, all) => all.indexOf(id) === index)

// Menas por mineral, con todas sus variantes de piedra.
let mc8Ores = {
    'carbón': ['minecraft:coal_ore', 'minecraft:deepslate_coal_ore', 'deeperdarker:gloomslate_coal_ore', 'deeperdarker:sculk_stone_coal_ore',
        'undergarden:depthrock_coal_ore', 'undergarden:shiverstone_coal_ore', 'ad_astra:venus_coal_ore', 'ad_astra:glacio_coal_ore'],
    hierro: ['minecraft:iron_ore', 'minecraft:deepslate_iron_ore', 'deeperdarker:gloomslate_iron_ore', 'deeperdarker:sculk_stone_iron_ore',
        'undergarden:depthrock_iron_ore', 'undergarden:shiverstone_iron_ore', 'ad_astra:moon_iron_ore', 'ad_astra:mars_iron_ore',
        'ad_astra:mercury_iron_ore', 'ad_astra:glacio_iron_ore'],
    cobre: ['minecraft:copper_ore', 'minecraft:deepslate_copper_ore', 'deeperdarker:gloomslate_copper_ore', 'deeperdarker:sculk_stone_copper_ore',
        'ad_astra:glacio_copper_ore'],
    oro: ['minecraft:gold_ore', 'minecraft:deepslate_gold_ore', 'minecraft:nether_gold_ore', 'deeperdarker:gloomslate_gold_ore',
        'deeperdarker:sculk_stone_gold_ore', 'undergarden:depthrock_gold_ore', 'ad_astra:venus_gold_ore'],
    redstone: ['minecraft:redstone_ore', 'minecraft:deepslate_redstone_ore', 'deeperdarker:gloomslate_redstone_ore', 'deeperdarker:sculk_stone_redstone_ore'],
    'lapislázuli': ['minecraft:lapis_ore', 'minecraft:deepslate_lapis_ore', 'deeperdarker:gloomslate_lapis_ore', 'deeperdarker:sculk_stone_lapis_ore',
        'ad_astra:glacio_lapis_ore'],
    diamante: ['minecraft:diamond_ore', 'minecraft:deepslate_diamond_ore', 'deeperdarker:gloomslate_diamond_ore', 'deeperdarker:sculk_stone_diamond_ore',
        'undergarden:depthrock_diamond_ore', 'undergarden:shiverstone_diamond_ore', 'ad_astra:mars_diamond_ore', 'ad_astra:venus_diamond_ore'],
    esmeralda: ['minecraft:emerald_ore', 'minecraft:deepslate_emerald_ore', 'deeperdarker:gloomslate_emerald_ore', 'deeperdarker:sculk_stone_emerald_ore'],
    cuarzo: ['minecraft:nether_quartz_ore'],
    'escombros ancestrales': ['minecraft:ancient_debris']
}
let mc8ModOres = {
    zinc: ['create:zinc_ore', 'create:deepslate_zinc_ore'],
    plata: ['occultism:silver_ore', 'occultism:silver_ore_deepslate'],
    mitril: ['irons_spellbooks:mithril_ore', 'irons_spellbooks:deepslate_mithril_ore'],
    torio: ['create_new_age:thorium_ore'],
    magnetita: ['create_new_age:magnetite_block'],
    tungsteno: ['createmetallurgy:wolframite_ore'],
    iesnio: ['occultism:iesnium_ore', 'occultism:iesnium_ore_natural'],
    desh: ['ad_astra:moon_desh_ore', 'ad_astra:deepslate_desh_ore'],
    ostrum: ['ad_astra:mars_ostrum_ore', 'ad_astra:deepslate_ostrum_ore'],
    calorita: ['ad_astra:venus_calorite_ore', 'ad_astra:deepslate_calorite_ore'],
    cloggrum: ['undergarden:depthrock_cloggrum_ore', 'undergarden:shiverstone_cloggrum_ore'],
    froststeel: ['undergarden:shiverstone_froststeel_ore'],
    utherium: ['undergarden:depthrock_utherium_ore', 'undergarden:shiverstone_utherium_ore', 'undergarden:tremblecrust_utherium_ore',
        'undergarden:dreadrock_utherium_ore'],
    regalium: ['undergarden:depthrock_regalium_ore', 'undergarden:shiverstone_regalium_ore'],
    rogdorium: ['undergarden:dreadrock_rogdorium_ore'],
    zanita: ['aether:zanite_ore'],
    gravitita: ['aether:gravitite_ore'],
    ambrosium: ['aether:ambrosium_ore']
}
let mc8AllOres = mc8Flat(mc8Ores).concat(mc8Flat(mc8ModOres))
let mc8MineralOf = mc8Reverse(Object.assign({}, mc8Ores, mc8ModOres))
// Bloques cuya procedencia se vigila.
let mc8Traced = {}
mc8AllOres.concat('minecraft:stone', 'minecraft:deepslate').forEach(id => { mc8Traced[id] = true })

// Cultivos por especie.
let mc8Crops = {
    trigo: ['minecraft:wheat'], zanahoria: ['minecraft:carrots'], papa: ['minecraft:potatoes'], remolacha: ['minecraft:beetroots'],
    'verruga del Nether': ['minecraft:nether_wart'], cacao: ['minecraft:cocoa'], 'bayas dulces': ['minecraft:sweet_berry_bush'],
    'planta odre': ['minecraft:pitcher_crop'], calabaza: ['minecraft:pumpkin'], 'melón': ['minecraft:melon']
}
let mc8ModCrops = {
    repollo: ['farmersdelight:cabbages'], cebolla: ['farmersdelight:onions'], arroz: ['farmersdelight:rice_panicles'],
    tomate: ['farmersdelight:tomatoes', 'farmersdelight:tomatoes_on_rope'], ajo: ['vampirism:garlic'], datura: ['occultism:datura'],
    magebloom: ['ars_nouveau:magebloom_crop'], sourceberry: ['ars_nouveau:sourceberry_bush'], mendosteen: ['ars_nouveau:mendosteen_pod'],
    bombegranate: ['ars_nouveau:bombegranate_pod'], frostaya: ['ars_nouveau:frostaya_pod'], bastion: ['ars_nouveau:bastion_pod'],
    belladona: ['hexerei:belladonna_plant'], 'mandrágora': ['hexerei:mandrake_plant'], artemisa: ['hexerei:mugwort_bush'],
    acedera: ['hexerei:yellow_dock_bush'], salvia: ['hexerei:sage_crop'], oddion: ['biomeswevegone:oddion_crop'],
    'arándano': ['biomeswevegone:blueberry_bush'], 'calabaza pálida': ['biomeswevegone:pale_pumpkin'], manzana: ['biomeswevegone:apple_fruit'],
    baobab: ['biomeswevegone:baobab_fruit'], 'manzana verde': ['biomeswevegone:green_apple_fruit'], 'fruta de alma': ['biomeswevegone:soul_fruit'],
    yuca: ['biomeswevegone:yucca_fruit'], blisterberry: ['undergarden:blisterberry_bush'], underbean: ['undergarden:underbean_bush'],
    gloomgourd: ['undergarden:gloomgourd'], coca: ['addictives:coca_crop'], amapola: ['addictives:poppy_crop'], tabaco: ['addictives:tobacco_crop'],
    'cáñamo': ['addictives:weed_crop'], hongos: ['addictives:shroom_colony']
}
let mc8CropOf = mc8Reverse(Object.assign({}, mc8Crops, mc8ModCrops))
let mc8ModHarvest = mc8Flat(mc8ModCrops)
let mc8AllHarvest = mc8Flat(mc8Crops).concat(mc8ModHarvest)
// Tallo que sigue unido al fruto que hizo crecer.
let mc8Stems = {'minecraft:pumpkin': 'minecraft:attached_pumpkin_stem', 'minecraft:melon': 'minecraft:attached_melon_stem',
    'biomeswevegone:pale_pumpkin': 'biomeswevegone:attached_pale_pumpkin_stem', 'undergarden:gloomgourd': 'undergarden:gloomgourd_stem_attached'}

// Comida que sale de la mesa de trabajo, del horno o de la Cooking Pot.
function mc8Named(mod, names) {
    return names.split(' ').map(name => mod + ':' + name)
}
let mc8Sandwiches = mc8Named('farmersdelight', 'egg_sandwich chicken_sandwich bacon_sandwich hamburger mutton_wrap')
let mc8Salads = mc8Named('farmersdelight', 'mixed_salad fruit_salad nether_salad gleaming_salad_block')
let mc8Feasts = mc8Named('farmersdelight', 'roast_chicken_block stuffed_pumpkin_block honey_glazed_ham_block shepherds_pie_block gleaming_salad_block rice_roll_medley_block')
let mc8Meals = mc8Named('farmersdelight', 'baked_cod_stew beef_stew cabbage_rolls chicken_soup dumplings fish_stew fried_rice mushroom_rice noodle_soup ' +
    'onion_soup pasta_with_meatballs pasta_with_mutton_chop pumpkin_soup ratatouille squid_ink_pasta vegetable_noodles vegetable_soup ' +
    'bacon_and_eggs grilled_salmon roasted_mutton_chops steak_and_potatoes stuffed_potato')
    .concat(mc8Feasts.filter(id => id !== 'farmersdelight:gleaming_salad_block'))
let mc8Dishes = mc8Meals.concat(mc8Sandwiches, mc8Salads,
    mc8Named('farmersdelight', 'bone_broth cooked_rice glow_berry_custard barbecue_stick cod_roll salmon_roll kelp_roll'),
    mc8Named('minecraft', 'beetroot_soup mushroom_stew rabbit_stew'), mc8Named('undergarden', 'bloody_stew indigo_stew inky_stew veiled_stew'),
    mc8Named('biomeswevegone', 'allium_oddion_soup white_puffball_stew'))
let mc8Cakes = mc8Named('minecraft', 'cake pumpkin_pie').concat(mc8Named('farmersdelight', 'apple_pie chocolate_pie sweet_berry_cheesecake'),
    mc8Named('biomeswevegone', 'blueberry_pie green_apple_pie'), ['undergarden:gloomgourd_pie', 'ars_nouveau:source_berry_pie'])
let mc8Foods = mc8Named('minecraft', 'bread cookie golden_apple golden_carrot baked_potato dried_kelp cooked_beef cooked_chicken cooked_cod cooked_mutton ' +
    'cooked_porkchop cooked_rabbit cooked_salmon').concat(mc8Cakes, mc8Dishes, mc8Named('farmersdelight',
    'honey_cookie sweet_berry_cookie melon_popsicle fried_egg beef_patty cooked_bacon'), ['vampirism:garlic_bread', 'ars_nouveau:source_berry_roll'])

// Armas que se fabrican en la mesa de trabajo o en la de herrería. Las de otros aparatos no registran autor.
let mc8AdvancedArms = mc8Named('irons_spellbooks', 'spellbreaker boreal_blade twilight_gale amethyst_rapier hellrazor legionnaire_flamberge').concat(
    mc8Named('cataclysm', 'the_incinerator soul_render the_annihilator astrape ceraunus ancient_spear cursed_bow meat_shredder laser_gatling'),
    mc8Named('deeperdarker', 'resonarium_sword warden_sword'), mc8Named('vampirism', 'heart_seeker_ultimate heart_striker_ultimate'),
    ['aether:gravitite_sword'], mc8Named('undergarden', 'forgotten_sword forgotten_battleaxe utherium_sword'))
let mc8ModArms = mc8AdvancedArms.concat(mc8Named('aether', 'skyroot_sword holystone_sword zanite_sword'), ['cataclysm:black_steel_sword'],
    mc8Named('undergarden', 'cloggrum_sword froststeel_sword spear'),
    mc8Named('vampirism', 'stake heart_seeker_normal heart_seeker_enhanced heart_striker_normal heart_striker_enhanced'))

// Piezas: un objetivo por pieza, para que el libro muestre cuál falta.
let mc8ToolNames = {pico: 'pickaxe', hacha: 'axe', pala: 'shovel', azada: 'hoe'}
let mc8ArmorNames = {casco: 'helmet', peto: 'chestplate', grebas: 'leggings', botas: 'boots'}
function mc8Pieces(names, material, label) {
    return Object.keys(names).map(name => ({name: name + ' ' + label, kind: 'craft', items: ['minecraft:' + material + '_' + names[name]], count: 1}))
}

function mc8Hunt(name, mobs, count, more) {
    return Object.assign({name: name, kind: 'kill', wild: true, mobs: mobs, count: count}, more || {})
}

function mc8Event(on, name, icon, count, more) {
    return Object.assign({name: name, kind: 'event', on: on, icon: icon, count: count}, more || {})
}

// Cantidad fabricada de una lista. distinct: cuenta la variedad.
function mc8Cook(name, items, count, distinct, icon) {
    let goal = {name: name, kind: 'craft', items: items, count: count}
    if (icon) goal.icon = icon
    return distinct ? Object.assign(goal, {each: 1, group: '^(.+)$'}) : goal
}

Object.assign(mc8Books, {
    CAZ: {number: 12, name: 'Cazador de Bestias', mastery: {cc: 21000, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 4000, pg: 5}, challenges: [
            {id: 'CAZ-I-01', name: 'El ganado salvaje', cc: 3900, pg: 3, goals: [mc8Hunt('vacas', ['minecraft:cow'], 15)]},
            {id: 'CAZ-I-02', name: 'El rastro del cerdo', cc: 3900, pg: 3, goals: [mc8Hunt('cerdos', ['minecraft:pig'], 15)]},
            {id: 'CAZ-I-03', name: 'La caza menor', cc: 3900, pg: 3, goals: [mc8Hunt('gallinas', ['minecraft:chicken'], 20)]},
            {id: 'CAZ-I-04', name: 'El cazador de praderas', cc: 3900, pg: 3, goals: [mc8Hunt('ovejas', ['minecraft:sheep'], 15)]}
        ]},
        {name: 'II', bonus: {cc: 9520, pg: 10}, challenges: [
            {id: 'CAZ-II-01', name: 'La presa veloz', cc: 9520, pg: 10, goals: [mc8Hunt('conejos', ['minecraft:rabbit'], 10)]},
            {id: 'CAZ-II-02', name: 'El jabalí del bosque', cc: 9520, pg: 10, goals: [mc8Hunt('Brutes u Hoglins', mc8Boars, 10)]},
            {id: 'CAZ-II-03', name: 'La caza acuática', cc: 9520, pg: 10, goals: [mc8Hunt('animales acuáticos', mc8WaterFauna, 10)]},
            {id: 'CAZ-II-04', name: 'Fauna del nuevo mundo', cc: 9520, pg: 10, goals: [mc8Hunt('animales salvajes de mods', mc8ModFauna, 5)]}
        ]},
        {name: 'III', bonus: {cc: 14660, pg: 15}, needs: ['EXP-II'], challenges: [
            {id: 'CAZ-III-01', name: 'Los depredadores', cc: 16150, pg: 21, goals: [mc8Hunt('depredadores de mods', mc8Predators, 5, {icon: 'ars_nouveau:wilden_horn'})]},
            {id: 'CAZ-III-02', name: 'La caza del hielo', cc: 12920, pg: 15, goals: [mc8Hunt('bestias de climas fríos', mc8ColdFauna, 5)]},
            {id: 'CAZ-III-03', name: 'La caza tropical', cc: 12920, pg: 15, goals: [mc8Hunt('bestias de jungla', mc8JungleFauna, 5)]},
            {id: 'CAZ-III-04', name: 'La gran diversidad', cc: 16150, pg: 21, goals: [
                mc8Hunt('especies distintas', mc8Fauna, 12, {each: 1, icon: 'minecraft:leather'})]}
        ]},
        {name: 'IV', bonus: {cc: 21150, pg: 20}, challenges: [
            {id: 'CAZ-IV-01', name: 'Las bestias temibles', cc: 25750, pg: 28, goals: [mc8Hunt('bestias peligrosas', mc8Dangerous, 5)]},
            {id: 'CAZ-IV-02', name: 'Las presas legendarias', cc: 25750, pg: 28, goals: [mc8Hunt('criaturas raras', mc8RareFauna, 3)]},
            {id: 'CAZ-IV-03', name: 'El arquero de los bosques', cc: 20600, pg: 20, goals: [
                mc8Hunt('animales con arco o ballesta', mc8Fauna, 20, {bow: true, icon: 'minecraft:bow'})]},
            {id: 'CAZ-IV-04', name: 'El cazador del reino', cc: 25750, pg: 28, goals: [
                mc8Hunt('especies distintas', mc8Fauna, 20, {each: 1, icon: 'minecraft:rabbit_hide'})]}
        ]}
    ]},
    MIN: {number: 13, name: 'Maestro Minero', mastery: {cc: 22500, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 4200, pg: 5}, challenges: [
            {id: 'MIN-I-01', name: 'La veta de carbón', cc: 3600, pg: 3, goals: [
                mc8Event('mine', 'menas de carbón', 'minecraft:coal_ore', 64, {ids: mc8Ores['carbón']})]},
            {id: 'MIN-I-02', name: 'El hierro del reino', cc: 4800, pg: 5, goals: [
                mc8Event('mine', 'menas de hierro', 'minecraft:iron_ore', 32, {ids: mc8Ores.hierro})]},
            {id: 'MIN-I-03', name: 'La era del cobre', cc: 4800, pg: 5, goals: [
                mc8Event('mine', 'menas de cobre', 'minecraft:copper_ore', 32, {ids: mc8Ores.cobre})]},
            {id: 'MIN-I-04', name: 'La primera cantera', cc: 3600, pg: 3, goals: [
                mc8Event('mine', 'bloques de piedra', 'minecraft:stone', 256, {ids: ['minecraft:stone']})]}
        ]},
        {name: 'II', bonus: {cc: 10200, pg: 10}, challenges: [
            {id: 'MIN-II-01', name: 'El metal precioso', cc: 10200, pg: 10, goals: [
                mc8Event('mine', 'menas de oro', 'minecraft:gold_ore', 32, {ids: mc8Ores.oro})]},
            {id: 'MIN-II-02', name: 'El mineral de la energía', cc: 10200, pg: 10, goals: [
                mc8Event('mine', 'menas de redstone', 'minecraft:redstone_ore', 64, {ids: mc8Ores.redstone})]},
            {id: 'MIN-II-03', name: 'El azul profundo', cc: 10200, pg: 10, goals: [
                mc8Event('mine', 'menas de lapislázuli', 'minecraft:lapis_ore', 16, {ids: mc8Ores['lapislázuli']})]},
            {id: 'MIN-II-04', name: 'El primer diamante', cc: 10200, pg: 10, goals: [
                mc8Event('mine', 'menas de diamante', 'minecraft:diamond_ore', 8, {ids: mc8Ores.diamante})]}
        ]},
        {name: 'III', bonus: {cc: 15720, pg: 15}, challenges: [
            {id: 'MIN-III-01', name: 'El tesoro de las cavernas', cc: 17300, pg: 21, goals: [
                mc8Event('mine', 'menas de diamante', 'minecraft:deepslate_diamond_ore', 32, {ids: mc8Ores.diamante})]},
            {id: 'MIN-III-02', name: 'La riqueza esmeralda', cc: 17300, pg: 21, goals: [
                mc8Event('mine', 'menas de esmeralda', 'minecraft:emerald_ore', 8, {ids: mc8Ores.esmeralda})]},
            {id: 'MIN-III-03', name: 'La cantera profunda', cc: 13840, pg: 15, goals: [
                mc8Event('mine', 'bloques de pizarra profunda', 'minecraft:deepslate', 512, {ids: ['minecraft:deepslate']})]},
            {id: 'MIN-III-04', name: 'Los minerales del reino', cc: 13840, pg: 15, goals: [
                mc8Event('mine', 'minerales de mods distintos', 'create:zinc_ore', 4, {ids: mc8Flat(mc8ModOres), each: 1, by: 'mineral'})]}
        ]},
        {name: 'IV', bonus: {cc: 22620, pg: 20}, challenges: [
            {id: 'MIN-IV-01', name: 'Los restos ancestrales', cc: 27600, pg: 28, goals: [
                mc8Event('mine', 'escombros ancestrales', 'minecraft:ancient_debris', 16, {ids: mc8Ores['escombros ancestrales']})]},
            {id: 'MIN-IV-02', name: 'La mina de diamantes', cc: 27600, pg: 28, goals: [
                mc8Event('mine', 'menas de diamante', 'minecraft:diamond_block', 64, {ids: mc8Ores.diamante})]},
            {id: 'MIN-IV-03', name: 'El cuarzo infernal', cc: 22080, pg: 20, goals: [
                mc8Event('mine', 'menas de cuarzo', 'minecraft:nether_quartz_ore', 128, {ids: mc8Ores.cuarzo})]},
            {id: 'MIN-IV-04', name: 'El maestro de las vetas', cc: 27600, pg: 28, goals: [
                mc8Event('mine', 'menas naturales', 'minecraft:diamond_pickaxe', 2000, {ids: mc8AllOres})]}
        ]}
    ]},
    AGR: {number: 14, name: 'Agricultura y Ganadería', mastery: {cc: 18750, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 3590, pg: 5}, challenges: [
            {id: 'AGR-I-01', name: 'El primer trigo', cc: 3210, pg: 3, goals: [
                mc8Event('harvest', 'trigo maduro', 'minecraft:wheat', 64, {ids: mc8Crops.trigo})]},
            {id: 'AGR-I-02', name: 'La huerta naranja', cc: 3210, pg: 3, goals: [
                mc8Event('harvest', 'zanahorias maduras', 'minecraft:carrot', 64, {ids: mc8Crops.zanahoria})]},
            {id: 'AGR-I-03', name: 'La cosecha de papas', cc: 3210, pg: 3, goals: [
                mc8Event('harvest', 'papas maduras', 'minecraft:potato', 64, {ids: mc8Crops.papa})]},
            {id: 'AGR-I-04', name: 'El primer rebaño', cc: 4280, pg: 5, goals: [mc8Event('breed', 'crías nacidas', 'minecraft:egg', 10)]}
        ]},
        {name: 'II', bonus: {cc: 8580, pg: 10}, challenges: [
            {id: 'AGR-II-01', name: 'La huerta roja', cc: 8480, pg: 10, goals: [
                mc8Event('harvest', 'remolachas maduras', 'minecraft:beetroot', 128, {ids: mc8Crops.remolacha})]},
            {id: 'AGR-II-02', name: 'La temporada de calabazas', cc: 8480, pg: 10, goals: [
                mc8Event('harvest', 'calabazas cultivadas', 'minecraft:pumpkin', 64, {ids: mc8Crops.calabaza})]},
            {id: 'AGR-II-03', name: 'Semillas del reino', cc: 8480, pg: 10, goals: [
                mc8Event('harvest', 'cultivos de mods distintos', 'farmersdelight:cabbage', 4, {ids: mc8ModHarvest, each: 1, by: 'crop'})]},
            {id: 'AGR-II-04', name: 'El criador', cc: 8480, pg: 10, goals: [mc8Event('breed', 'crías nacidas', 'minecraft:hay_block', 25)]}
        ]},
        {name: 'III', bonus: {cc: 13150, pg: 15}, challenges: [
            {id: 'AGR-III-01', name: 'La gran cosecha', cc: 12200, pg: 15, goals: [
                mc8Event('harvest', 'cultivos maduros', 'minecraft:iron_hoe', 512, {ids: mc8AllHarvest})]},
            {id: 'AGR-III-02', name: 'La granja diversa', cc: 12200, pg: 15, goals: [
                mc8Event('breed', 'especies criadas', 'minecraft:golden_carrot', 5, {each: 1, by: 'species'})]},
            {id: 'AGR-III-03', name: 'La variedad de semillas', cc: 15250, pg: 21, goals: [
                mc8Event('harvest', 'cultivos distintos', 'minecraft:wheat_seeds', 10, {ids: mc8AllHarvest, each: 1, by: 'crop'})]},
            {id: 'AGR-III-04', name: 'La huerta especial', cc: 12200, pg: 15, goals: [
                mc8Event('harvest', 'cultivos de mods', 'farmersdelight:tomato', 128, {ids: mc8ModHarvest})]}
        ]},
        {name: 'IV', bonus: {cc: 18850, pg: 20}, challenges: [
            {id: 'AGR-IV-01', name: 'El gran productor', cc: 21850, pg: 28, goals: [
                mc8Event('harvest', 'cultivos maduros', 'minecraft:diamond_hoe', 2000, {ids: mc8AllHarvest})]},
            {id: 'AGR-IV-02', name: 'El señor de los rebaños', cc: 21850, pg: 28, goals: [mc8Event('breed', 'crías nacidas', 'minecraft:lead', 100)]},
            {id: 'AGR-IV-03', name: 'El jardín de las veinte semillas', cc: 21850, pg: 28, goals: [
                mc8Event('harvest', 'cultivos distintos', 'minecraft:melon_seeds', 20, {ids: mc8AllHarvest, each: 1, by: 'crop'})]},
            {id: 'AGR-IV-04', name: 'El sustento del reino', cc: 21850, pg: 28, goals: [
                mc8Event('harvest', 'cultivos de mods', 'farmersdelight:onion', 512, {ids: mc8ModHarvest})]}
        ]}
    ]},
    GAS: {number: 15, name: 'Maestro de la Gastronomía', mastery: {cc: 18750, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 3590, pg: 5}, challenges: [
            {id: 'GAS-I-01', name: 'El pan del pueblo', cc: 3210, pg: 3, goals: [mc8Cook('panes', ['minecraft:bread'], 64)]},
            {id: 'GAS-I-02', name: 'El pequeño pastelero', cc: 3210, pg: 3, goals: [mc8Cook('galletas', ['minecraft:cookie'], 16)]},
            {id: 'GAS-I-03', name: 'El equipo de cocina', cc: 4280, pg: 5, goals: [
                mc8Cook('cuchillo', mc8Named('farmersdelight', 'iron_knife flint_knife golden_knife diamond_knife netherite_knife'), 1),
                mc8Cook('Cooking Pot', ['farmersdelight:cooking_pot'], 1)]},
            {id: 'GAS-I-04', name: 'El primer menú', cc: 3210, pg: 3, goals: [mc8Cook('alimentos distintos', mc8Foods, 4, true, 'minecraft:bowl')]}
        ]},
        {name: 'II', bonus: {cc: 8580, pg: 10}, challenges: [
            {id: 'GAS-II-01', name: 'La carta del cocinero', cc: 8480, pg: 10, goals: [
                mc8Cook('platos distintos', mc8Dishes, 8, true, 'minecraft:rabbit_stew')]},
            {id: 'GAS-II-02', name: 'La mesa de los viajeros', cc: 8480, pg: 10, goals: [mc8Cook('sándwiches', mc8Sandwiches, 16)]},
            {id: 'GAS-II-03', name: 'La comida saludable', cc: 8480, pg: 10, goals: [mc8Cook('ensaladas', mc8Salads, 16)]},
            {id: 'GAS-II-04', name: 'La celebración', cc: 8480, pg: 10, goals: [mc8Cook('pasteles', mc8Cakes, 8)]}
        ]},
        {name: 'III', bonus: {cc: 13150, pg: 15}, needs: ['AGR-II'], challenges: [
            {id: 'GAS-III-01', name: 'La cocina variada', cc: 12200, pg: 15, goals: [
                mc8Cook('platos distintos', mc8Dishes, 15, true, 'farmersdelight:fried_rice')]},
            {id: 'GAS-III-02', name: 'El cocinero profesional', cc: 12200, pg: 15, goals: [
                mc8Cook('comidas elaboradas', mc8Meals, 64, false, 'farmersdelight:beef_stew')]},
            {id: 'GAS-III-03', name: 'El degustador', cc: 12200, pg: 15, goals: [
                mc8Event('eat', 'alimentos distintos consumidos', 'minecraft:apple', 20, {each: 1})]},
            {id: 'GAS-III-04', name: 'Los banquetes', cc: 15250, pg: 21, goals: [mc8Cook('platos de banquete', mc8Feasts, 8)]}
        ]},
        {name: 'IV', bonus: {cc: 18850, pg: 20}, challenges: [
            {id: 'GAS-IV-01', name: 'La carta real', cc: 23000, pg: 28, goals: [
                mc8Cook('platos distintos', mc8Dishes, 25, true, 'farmersdelight:steak_and_potatoes')]},
            {id: 'GAS-IV-02', name: 'La gran cocina', cc: 23000, pg: 28, goals: [
                mc8Cook('comidas elaboradas', mc8Meals, 256, false, 'farmersdelight:noodle_soup')]},
            {id: 'GAS-IV-03', name: 'El paladar del reino', cc: 18400, pg: 20, goals: [
                mc8Event('eat', 'alimentos distintos consumidos', 'minecraft:golden_apple', 40, {each: 1})]},
            {id: 'GAS-IV-04', name: 'El festín del maestro', cc: 23000, pg: 28, goals: [
                mc8Cook('Squid Ink Pasta', ['farmersdelight:squid_ink_pasta'], 4), mc8Cook('Ratatouille', ['farmersdelight:ratatouille'], 4),
                mc8Cook('Baked Cod Stew', ['farmersdelight:baked_cod_stew'], 4), mc8Cook('Pasta with Meatballs', ['farmersdelight:pasta_with_meatballs'], 4),
                mc8Cook('Grilled Salmon', ['farmersdelight:grilled_salmon'], 4)]}
        ]}
    ]},
    HER: {number: 16, name: 'Maestro Herrero', mastery: {cc: 21000, pg: 40}, levels: [
        {name: 'I', bonus: {cc: 3920, pg: 5}, challenges: [
            {id: 'HER-I-01', name: 'La primera forja', cc: 4480, pg: 5, goals: mc8Pieces(mc8ToolNames, 'iron', 'de hierro')},
            {id: 'HER-I-02', name: 'La armadura de hierro', cc: 4480, pg: 5, goals: mc8Pieces(mc8ArmorNames, 'iron', 'de hierro')},
            {id: 'HER-I-03', name: 'El yunque del aprendiz', cc: 3360, pg: 3, goals: [mc8Cook('yunque', ['minecraft:anvil'], 1)]},
            {id: 'HER-I-04', name: 'El fuego de la forja', cc: 3360, pg: 3, goals: [mc8Cook('alto horno', ['minecraft:blast_furnace'], 1)]}
        ]},
        {name: 'II', bonus: {cc: 9520, pg: 10}, challenges: [
            {id: 'HER-II-01', name: 'Las herramientas de diamante', cc: 9520, pg: 10, goals: mc8Pieces(mc8ToolNames, 'diamond', 'de diamante')},
            {id: 'HER-II-02', name: 'La armadura brillante', cc: 9520, pg: 10, goals: mc8Pieces(mc8ArmorNames, 'diamond', 'de diamante')},
            {id: 'HER-II-03', name: 'La primera mejora', cc: 9520, pg: 10, goals: [
                mc8Event('enchant', 'objetos encantados', 'minecraft:enchanting_table', 5)]},
            {id: 'HER-II-04', name: 'La defensa de los caballeros', cc: 9520, pg: 10, goals: [mc8Cook('escudos', ['minecraft:shield'], 5)]}
        ]},
        {name: 'III', bonus: {cc: 14660, pg: 15}, needs: ['MIN-II'], challenges: [
            {id: 'HER-III-01', name: 'Los adornos del reino', cc: 17100, pg: 21, goals: [
                mc8Event('trim', 'patrones de adorno distintos', 'minecraft:smithing_table', 4, {each: 1})]},
            {id: 'HER-III-02', name: 'El arsenal de los artesanos', cc: 13680, pg: 15, goals: [
                mc8Cook('armas de mods distintas', mc8ModArms, 5, true, 'aether:zanite_sword')]},
            {id: 'HER-III-03', name: 'La reparación del equipo', cc: 13680, pg: 15, goals: [
                mc8Event('repair', 'herramientas reparadas', 'minecraft:chipped_anvil', 10)]},
            {id: 'HER-III-04', name: 'La forja encantada', cc: 13680, pg: 15, goals: [
                mc8Event('enchant', 'objetos encantados', 'minecraft:enchanted_book', 15)]}
        ]},
        {name: 'IV', bonus: {cc: 21000, pg: 20}, challenges: [
            {id: 'HER-IV-01', name: 'La armadura ancestral', cc: 24500, pg: 28, goals: mc8Pieces(mc8ArmorNames, 'netherite', 'de netherita')},
            {id: 'HER-IV-02', name: 'Las herramientas ancestrales', cc: 24500, pg: 28, goals: mc8Pieces(mc8ToolNames, 'netherite', 'de netherita')},
            {id: 'HER-IV-03', name: 'El maestro de los adornos', cc: 24500, pg: 28, goals: [
                mc8Event('trim', 'patrones de adorno distintos', 'minecraft:netherite_chestplate', 8, {each: 1})]},
            {id: 'HER-IV-04', name: 'El arsenal legendario', cc: 24500, pg: 28, goals: [
                mc8Cook('armas avanzadas distintas', mc8AdvancedArms, 10, true, 'cataclysm:the_incinerator')]}
        ]}
    ]}
})
