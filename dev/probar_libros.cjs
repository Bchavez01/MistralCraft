// Verifica cada libro completo con el servidor simulado. Uso: node dev/probar_libros.cjs [EXP|LCH|CON|ING|MAG|BRU|REL|SEG|NOC|DIM|VID]
// Comprueba premios, niveles, tareas de FTB Quests, reinicio y el comando /mcdev verificar. No carga Minecraft.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'kubejs/server_scripts/mistral_dev.js'), 'utf8')
const snbt = file => fs.readFileSync(path.join(root, 'config/ftbquests/quests', file), 'utf8')
// Totales de F4-D02 §1 y §2 por rama. Los libros con mods, del Libro de Maestrías v0.2.
const totals = {EXP: [230000, 318], LCH: [300000, 332], CON: [210000, 310], ING: [360000, 326], MAG: [320000, 328], BRU: [360000, 334],
    REL: [305000, 328], SEG: [320000, 312], NOC: [295000, 316], DIM: [390000, 322], VID: [230000, 308]}
const files = {EXP: 'exploracion', LCH: 'lucha', CON: 'construccion', ING: 'ingenieria', MAG: 'magia_ars', BRU: 'brujeria', REL: 'reliquias',
    SEG: 'seguridad', NOC: 'noche_vampiro', DIM: 'jefes', VID: 'vida'}
// Capítulo de la ruta B en los libros de ruta única.
const filesB = {MAG: 'magia_iron', NOC: 'noche_cazador'}

// Objetos de muestra. El cotejo con los mods reales se hace aparte sobre sus archivos.
const colors = ['red', 'blue', 'white', 'cyan', 'lime', 'pink', 'black']
const woods = ['oak', 'spruce', 'birch', 'cherry']
const tags = {planks: woods.map(w => w + '_planks'), wooden_doors: woods.map(w => w + '_door'), trapdoors: ['oak_trapdoor', 'iron_trapdoor'],
    fences: ['oak_fence'], walls: ['cobblestone_wall'], fence_gates: ['oak_fence_gate'], wool_carpets: colors.map(c => c + '_carpet'),
    banners: colors.map(c => c + '_banner'), candles: ['candle', 'red_candle', 'blue_candle', 'white_candle', 'cyan_candle'],
    'artifacts:artifacts': ['artifacts:lucky_scarf', 'artifacts:power_glove', 'artifacts:running_shoes', 'artifacts:snorkel']}
const slots = ['helmet', 'chestplate', 'leggings', 'boots']
const items = new Set([...Object.values(tags).flat().map(i => 'minecraft:' + i), 'minecraft:dirt', 'minecraft:glass_pane', 'minecraft:red_stained_glass_pane',
    ...['helmet', 'chestplate', 'leggings', 'boots'].map(i => 'minecraft:iron_' + i),
    ...colors.flatMap(c => ['minecraft:' + c + '_concrete', 'minecraft:' + c + '_concrete_powder', 'minecraft:' + c + '_bed', 'minecraft:' + c + '_glazed_terracotta',
        'refurbished_furniture:' + c + '_sofa', 'refurbished_furniture:' + c + '_toilet', 'refurbished_furniture:' + c + '_kitchen_sink', 'refurbished_furniture:' + c + '_lamp']),
    ...woods.flatMap(w => ['chair', 'table', 'desk', 'drawer', 'crate', 'storage_cabinet'].map(f => 'refurbished_furniture:' + w + '_' + f)),
    ...woods.flatMap(w => ['roof', 'lower_roof', 'steep_roof', 'top_roof', 'attic_roof', 'upper_steep_roof'].map(f => 'mcwroofs:' + w + '_' + f)),
    ...['oak_log_bridge_middle', 'rope_oak_bridge', 'oak_bridge_pier', 'stone_brick_bridge', 'balustrade_mud_bricks_bridge', 'iron_bridge', 'iron_bridge_stair', 'glass_bridge'].map(i => 'mcwbridges:' + i),
    ...['angry', 'carved', 'crying', 'cut_blank', 'duh', 'glad', 'polished', 'sad', 'rough'].map(i => 'chipped:' + i + '_stone'), 'minecraft:waxed_cut_copper',
    // Muestras de los libros con mods para las expresiones del catálogo.
    ...['wandering_magician', 'pyromancer', 'netherite_mage'].flatMap(s => slots.map(p => `irons_spellbooks:${s}_${p}`)),
    ...['hood', 'robes', 'leggings', 'boots'].map(p => 'ars_nouveau:sorcerer_' + p), ...['helmet', 'chestplate', 'boots'].map(p => 'hexerei:witch_' + p),
    ...['broom_seat', 'broom_brush', 'broom_keychain', 'willow_broom', 'mahogany_broom', 'witch_hazel_broom', 'crystal_ball', 'blood_sigil',
        'crow_ankh_amulet', 'gold_rings', 'reading_glasses', 'warhammer', 'willow_altar'].map(i => 'hexerei:' + i),
    ...tags.candles.map(c => 'minecraft:' + c), ...tags['artifacts:artifacts'], 'relics:arrow_quiver',
    ...['universal_block_reinforcer_lvl1', 'reinforced_stone', 'keycard_lv1', 'whitelist_module', 'blacklist_module', 'harming_module', 'redstone_module']
        .map(i => 'securitycraft:' + i),
    'vampirism:coffin_red', 'vampirism:heart_seeker_enhanced', 'vampirism:hunter_axe_enhanced', 'aether:gravitite_sword', 'minecraft:netherite_sword',
    'deeperdarker:warden_sword'])

function run(code) {
    let now = 1000, tick = 0
    const values = new Map(), online = [], errors = [], logs = [], said = []
    const storage = {contains: k => values.has(k), getString: k => values.get(k) || '', putString: (k, v) => values.set(k, v)}
    const chapter = snbt(`chapters/${files[code]}.snbt`) + (filesB[code] ? snbt(`chapters/${filesB[code]}.snbt`) : '')
    const openA = filesB[code] ? code + ' A' : code, openB = filesB[code] ? code + ' B' : code
    const ids = new Set([...chapter.matchAll(/id: "([0-9A-F]{16})"/g)].map(m => m[1]))
    const fake = {}
    const iterator = list => { let i = 0; return {hasNext: () => i < list.length, next: () => list[i++]} }
    const registry = {keySet: () => ({iterator: () => iterator([...items])}),
        getTagOrEmpty: tag => ({iterator: () => iterator((tags[tag.replace('minecraft:', '')] || []).map(i => ({getRegisteredName: () => i.includes(':') ? i : 'minecraft:' + i})))}),
        'containsKey(net.minecraft.resources.ResourceLocation)': id => items.has(id), 'get(net.minecraft.resources.ResourceLocation)': id => id}
    class Cutter { constructor(p) { this.p = p; this.input = null; this.hand = null }
        getCarried() { return stackOf(this.hand) }
        getSlot(i) { assert.equal(i, 0); return {getItem: () => stackOf(this.input)} } }
    const stackOf = s => ({isEmpty: () => !s || s[1] <= 0, getId: () => s[0], getCount: () => s[1]})
    const classes = {'io.redspace.ironsspellbooks.gui.arcane_anvil.ArcaneAnvilMenu': Anvil,
        'io.redspace.ironsspellbooks.api.spells.ISpellContainer': {isSpellContainer: s => !!s.spells, get: s => ({isImproved: () => !!s.improved,
            getActiveSpells: () => ({size: () => Object.keys(s.spells).length, get: i => ({spellData: () => ({getLevel: () => Object.values(s.spells)[i],
                getSpell: () => ({getSpellId: () => Object.keys(s.spells)[i]})})})})})},
        'net.minecraft.world.inventory.StonecutterMenu': Cutter, 'net.minecraft.core.registries.Registries': {ITEM: 'item', BLOCK: 'block', STRUCTURE: 'structure', BIOME: 'biome'},
        'net.minecraft.core.registries.BuiltInRegistries': {ITEM: registry, BLOCK: registry, ENTITY_TYPE: {'containsKey(net.minecraft.resources.ResourceLocation)': () => true}},
        'net.minecraft.stats.Stats': {ITEM_CRAFTED: 'crafted'}, 'java.util.Collections': {max: list => Math.max(...list)},
        'net.minecraft.resources.ResourceLocation': {parse: x => x}, 'net.minecraft.tags.TagKey': {create: (r, id) => id}}
    const blocks = new Map()
    let api, commands, ticks, handlers, completed, totalsById
    const server = {getPersistentData: () => storage, tell: m => said.push(m), getTickCount: () => tick,
        getPlayerList: () => ({getPlayers: () => ({size: () => online.length, get: i => online[i]})}), runCommandSilent: execute}
    function player(name) {
        const p = {name, uuid: 'id-' + name, dim: 'minecraft:overworld', biome: 'minecraft:badlands', spot: null, inbox: [], crafted: {}, bag: {}, done: new Set(), creative: true, task: new Map()}
        const level = {isClientSide: () => false, getDimension: () => p.dim, dimension: p.dim, hasChunk: () => true,
            getBlock: (x, y, z) => ({getId: () => blocks.get([x, y, z].join()) || 'minecraft:air'}),
            registryAccess: () => ({registryOrThrow: () => registry}),
            structureManager: () => ({hasAnyStructureAt: () => !!p.spot, ...Object.fromEntries(['net.minecraft.tags.TagKey', 'net.minecraft.world.level.levelgen.structure.Structure']
                .map(t => [`getStructureWithPieceAt(net.minecraft.core.BlockPos,${t})`, (_, id) => ({isValid: () => !!p.spot && p.spot[0] === id.replace('#', ''), getChunkPos: () => ({x: p.spot[1], z: 0})})]))})}
        Object.assign(p, {getUuid: () => p.uuid, getServer: () => server, getLevel: () => level, isSpectator: () => false, isPlayer: () => true, isFake: () => false,
            isCreative: () => p.creative, tell: m => p.inbox.push(String(m)), setStatusMessage: m => { p.bar = String(m) }, getBlock: () => ({getBiomeId: () => p.biome}), getGameProfile: () => ({getName: () => name}),
            blockPosition: () => 0, getX: () => 0.5, getY: () => 64, getZ: () => 0.5, isAdvancementDone: id => p.done.has(id),
            getStats: () => ({getItemsCrafted: id => p.crafted[id] || 0}),
            getInventory: () => { const list = Object.entries(p.bag).filter(([, n]) => n > 0)
                return {getContainerSize: () => 41, getItem: i => ({isEmpty: () => !list[i], getId: () => list[i][0], getCount: () => list[i][1]})} }})
        return p
    }
    // KubeJS: getDirectEntity() no existe, se llama getImmediate(). La víctima tiene un UUID nuevo en cada baja.
    let victims = 0
    const died = (p, type, dim = p.dim, direct = 'minecraft:player', monster = true, damage = 'minecraft:player_attack', id = 'victima-' + ++victims) =>
        handlers.death({getSource: () => ({getPlayer: () => p, getImmediate: () => ({getType: () => direct}), typeHolder: () => ({getRegisteredName: () => damage})}),
            getEntity: () => ({getType: () => type, getUuid: () => id, getServer: () => server, isMonster: () => monster,
                getLevel: () => ({getDimension: () => dim, structureManager: () => ({hasAnyStructureAt: () => false})}), blockPosition: () => 0})})
    const put = (p, id, x) => { blocks.set([x, 70, 0].join(), id)
        handlers.placed({getEntity: () => p, getLevel: p.getLevel, getBlock: () => ({getId: () => id, getPos: () => ({getX: () => x, getY: () => 70, getZ: () => 0})})}) }
    // Como el juego, rechaza advancement, give y clear con un UUID: hace falta @s.
    // Interpreta solo los comandos que usa el motor. Cualquier otro hace fallar la prueba.
    let mobs = [], arrow = false
    function execute(text) {
        const who = online.find(p => text.includes(p.uuid)) || online[0]
        let m
        if ((m = text.match(/^execute as \S+ run advancement (grant|revoke) @s only (\S+)$/))) return void (m[1] === 'grant' ? who.done.add(m[2]) : who.done.delete(m[2]))
        if ((m = text.match(/^execute as \S+ run give @s (\S+) (\d+)$/))) { assert(items.has(m[1])); who.bag[m[1]] = (who.bag[m[1]] || 0) + Number(m[2]); return }
        if ((m = text.match(/^execute as \S+ run clear @s (\S+) (\d+)$/))) { who.bag[m[1]] -= Number(m[2]); return }
        if ((m = text.match(/^setblock (-?\d+) (-?\d+) (-?\d+) (\S+)$/))) return void blocks.set(m.slice(1, 4).join(), m[4])
        if ((m = text.match(/^execute in (\S+) run tp \S+ \S+ \S+ \S+$/))) return void (who.dim = m[1])
        if ((m = text.match(/^execute at \S+ run summon (\S+) .*Tags:\["(\w+)"\]/))) return void (m[2] === 'mc8_flecha' ? arrow = true : mobs.push(m[1]))
        if (text === 'kill @e[tag=mc8_prueba]') return void (mobs = [])
        if (/^kill @e\[tag=mc8_flecha\]$/.test(text)) return void (arrow = false)
        if ((m = text.match(/^execute as @e\[tag=mc8_prueba\] run damage @s 100000 (minecraft:generic_kill by|minecraft:arrow by \S+ from|irons_spellbooks:fire_magic by|ars_nouveau:spell by) \S+$/))) {
            const bow = m[1].includes('arrow')
            assert.equal(arrow, bow)
            for (const mob of mobs.splice(0)) died(who, mob, who.dim, bow ? 'minecraft:arrow' : 'minecraft:player', true, m[1].split(' ')[0])
            return
        }
        throw Error('Comando no previsto: ' + text)
    }
    const FTBQuests = {getObject: (_, id) => ({getMaxProgress: () => totalsById.get(id) || 1}), getServerDataFromPlayer: p => ({
        isCompleted: id => (p.task.get(id) || 0) >= (totalsById.get(id) || 1), getTaskProgress: id => p.task.get(id) || 0,
        addProgress: (id, n) => { assert(ids.has(id), 'tarea inexistente ' + id); p.task.set(id, Math.min(totalsById.get(id) || 1, (p.task.get(id) || 0) + n)) },
        reset: id => { assert(ids.has(id), 'capítulo inexistente ' + id); for (const task of [...p.task.keys()]) if (task.startsWith(id.slice(0, 6))) p.task.delete(task) }})}
    let hurt
    function load() {
        ticks = []; handlers = {}; completed = {}; totalsById = new Map(); hurt = {}
        const node = name => ({name, children: {}, requires(f) { this.check = f; return this }, executes(f) { this.fn = f; return this }, then(c) { this.children[c.name] = c; return this }})
        const arg = {create() {}, getResult: (ctx, key) => ctx.input[key]}
        const context = vm.createContext({Date: {now: () => now}, console: {error: e => errors.push(e), info: e => logs.push(e)},
            EntityEvents: {beforeHurt() {}, afterHurt: (type, f) => { if (f) hurt[type] = f }, death: (a, b) => { if (!b) handlers.death = a }},
            BlockEvents: Object.fromEntries(['placed', 'rightClicked', 'broken'].map(n => [n, f => { handlers[n] = f }])),
            ItemEvents: {crafted() {}, entityInteracted: f => { handlers.interacted = f }}, NativeEvents: {onEvent: (...a) => { const f = a.pop(), type = a.pop(); if (/LeftClickBlock$/.test(type)) { assert.equal(a[0], 'highest'); handlers.hit = f } if (/EntityInteractSpecific$/.test(type)) handlers.villager = f }}, Java: {loadClass: n => classes[n] || n}, FTBQuests,
            Item: {of: id => ({onCraftedBy: (_, p, n) => { p.crafted[id] = (p.crafted[id] || 0) + n }})},
            FTBQuestsEvents: {completed: (id, f) => { completed[id] = f }, customTask: (id, f) => f({setMaxProgress: n => { if ([...ids].some(i => i.slice(0, 6) === id.slice(0, 6))) assert(ids.has(id), 'total de una tarea inexistente ' + id); totalsById.set(id, n) }})},
            ServerEvents: {tick: f => ticks.push(f), commandRegistry: f => f({commands: {literal: node, argument: node}, arguments: {STRING: Object.assign({}, arg, {getResult: (...a) => { const v = arg.getResult(...a); assert.doesNotMatch(String(v), /\s/, 'STRING acepta una sola palabra'); return v }}), GREEDY_STRING: arg}, register: t => { commands = t }})}})
        vm.runInContext(source, context)
        api = name => vm.runInContext(name, context)
        // Las lecturas de mods no existen fuera del juego: se sustituyen por jugador, como hace el verificador.
        Object.assign(api('mc8Fake'), fake)
    }
    const command = (p, verb, text) => { const leaf = Object.values(commands.children[verb].children)[0]
        leaf.fn({source: {getPlayerOrException: () => p}, input: {[leaf.name]: text}}); return p.inbox.at(-1) }
    const wait = (n = 80) => { for (let i = 0; i < n; i++) { tick++; now += 50; ticks.forEach(f => f({server})) } }
    load()
    const book = api('mc8Books')[code]
    for (const level of book.levels) for (const c of level.challenges) for (const g of c.goals || []) for (const i of g.items || []) if (/^[a-z]/.test(i)) items.add(i)
    const ana = player('ana'), beto = player('beto')
    online.push(ana, beto)
    for (const p of [ana, beto]) fake[p.uuid] = {vampirism_level: 0, vampirism_skills: 0, ars_glyphs: 0, worn: [], ride: {type: ''}, village: null, held: []}
    load()

    // Métodos que KubeJS 2101.7.2 renombra y que el motor no debe llamar por su nombre original.
    for (const name of ['getDirectEntity', 'getMsgId', 'dimension', 'getUUID', 'getStringUUID', 'getGameTime', 'getYRot', 'getXRot', 'getDeltaMovement'])
        assert(!source.replace(/\/\/.*/g, '').includes('.' + name + '()'), 'KubeJS no ofrece ' + name + '()')

    // 1. Las misiones visibles cubren todos los objetivos y sus recompensas suman el total de la rama.
    const prefix = [...ids][0].slice(0, 6)
    const lang = snbt('lang/en_us.snbt')
    const sum = unit => [...lang.matchAll(new RegExp(`reward\\.${prefix}.*"([\\d.]+) ${unit}"`, 'g'))].reduce((n, m) => n + Number(m[1].replaceAll('.', '')), 0)
    assert.deepEqual([sum('CC'), sum('PG')], totals[code])

    // 2. Lo anterior a la activación no cuenta.
    for (const i of items) { ana.crafted[i] = 500; ana.bag[i] = 0 }
    ana.bag['minecraft:bricks'] = 64
    for (const l of book.levels) for (const c of l.challenges) for (const g of c.goals || []) if (g.advancement) ana.done.add(g.advancement)
    if (filesB[code]) {
        assert.match(command(ana, 'libro', code), /Elige una ruta/)
        assert.equal(api('mc8ReadBooks')(storage, ana.uuid).books[code], undefined, 'se activó sin elegir ruta')
    }
    assert.match(command(ana, 'libro', openA), /Libro activado/)
    wait()
    assert.match(command(ana, 'libro', code), /Ganado: 0 CC y 0 PG/)

    // 3. Se provoca cada objetivo al revés: los niveles altos se adelantan y sus premios esperan.
    const prize = () => command(ana, 'libro', code).match(/Ganado: (\d+) CC y (\d+) PG/).slice(1).map(Number)
    const mc8Items = api('mc8Items')
    const pending = book.levels.flatMap(l => l.challenges).filter(c => c.pending)
    const deferred = []
    let x = 0
    const mine = fake[ana.uuid]
    // Hecho de prueba para un objetivo event: id válido y claves distintas por unidad.
    const eventFor = (g, n) => {
        const ids = (g.ids || [g.on === 'cast' ? 'ars_nouveau' : 'minecraft:prueba']).map(i => i.replace(/^\^/, ''))
        return {on: g.on, id: g.by === 'id' ? ids[n % ids.length] : ids[0], tags: g.tag ? [g.tag] : [], amount: g.each || 1,
            key: 'k' + n, villager: 'v' + n, profession: 'p' + n}
    }
    const kept = g => ((api('mc8ReadBooks')(storage, ana.uuid).books[code].count || {})[g.c] || {})[g.name] || 0
    function ride(c, g, full) {
        const at = (x, tick, biome = 'minecraft:plains') => { mine.ride = {type: g.vehicles[0], dim: 'minecraft:overworld', x, z: 0, biome, tick}; wait(40) }
        if (g.by === 'biome') for (let n = 0; n < g.count; n++) at(n, n * 10, 'minecraft:bioma_' + n)
        else {
            at(0, 0)
            // Un salto de 10.000 bloques en un tick es un teletransporte: no suma.
            at(10000, 1)
            assert.equal(kept({c: c.id, name: g.name}), 0, 'el teletransporte sumó distancia')
            for (let n = 1; !full() && n < 20; n++) at(10000 + n * 390, 1 + n * 200)
        }
        mine.ride = {type: ''}
        wait()
    }
    function perform(c) {
        for (const biomes of Object.values(c.biomes || {})) { ana.biome = 'minecraft:' + biomes[0]; wait() }
        ana.biome = 'minecraft:badlands'
        for (const place of c.places || []) for (let n = 0; n < (c.repeat || 1); n++) { ana.spot = [api('mc8Places')[place][0].replace('#', ''), ++x]; wait(); ana.spot = null }
        for (const g of c.goals || []) {
            const full = () => (api('mc8ReadBooks')(storage, ana.uuid).books[code].seen[c.id] || []).includes(g.name)
            // Basta una ruta: la B se prueba con el verificador. Lo que exige cobrar otro nivel antes se hace al final.
            if (g.route === 'B' || g.pending) continue
            if (g.afterLevel && !deferred.includes(g)) { deferred.push(g); continue }
            // Objetivos que comparten objetos: una cama es mueble distinto y de dormitorio.
            if (full()) continue
            const shared = (((api('mc8ReadBooks')(storage, ana.uuid).books[code].count || {})[c.id] || {})[g.name] || 0) > 0
            // Lo reunido para otro desafío también contaría aquí si siguiera en el inventario.
            for (const i in ana.bag) ana.bag[i] = i === 'minecraft:bricks' ? 64 : 0
            const groups = g.items && [...new Map(mc8Items(c, g).map(e => [g.distinct ? e.id : e.key, e.id])).values()]
            if (g.kind === 'done') { ana.done.add(g.advancement); wait(); assert(full()); continue }
            ana.bar = ''
            if (g.kind === 'ride') { ride(c, g, full); assert(full(), `${c.id} ${g.name} no se completó`); continue }
            if (g.kind === 'worn') mine.worn = []
            if (g.kind === 'build') { mine.village = {id: 'aldea-' + ++x, buildings: []}; wait() }
            if (g.kind === 'kill') { mine.held = g.holding ? [g.holding[0]] : []; mine.inVillage = !!g.village }
            for (let n = 0; n < g.count; n++) {
                // En la penúltima unidad sigue incompleto: la cantidad exacta importa.
                if (n === g.count - 1) { wait(); assert(shared || !full(), `${c.id} ${g.name} se completó antes de tiempo`) }
                if (g.kind === 'kill') {
                    // Con each, un tipo o una dimensión que el objetivo aún no tenga.
                    const next = kept({c: c.id, name: g.name})
                    const dim = g.by === 'dim' ? ['minecraft:overworld', 'aether:the_aether', 'minecraft:the_end'][next % 3] : g.dims ? g.dims[0] : 'minecraft:overworld'
                    const mob = g.each && g.by !== 'dim' ? g.mobs[next % g.mobs.length] : g.mobs[0]
                    const damage = g.magic ? 'ars_nouveau:spell' : 'minecraft:player_attack'
                    if (g.dims) died(ana, mob, 'minecraft:the_end', 'minecraft:player', true, damage)
                    if (g.arrow) { died(ana, mob, dim); died(ana, 'minecraft:cow', dim, 'minecraft:arrow', false) }
                    // Sin magia, sin el objeto exigido o fuera de la aldea no cuenta.
                    if (g.magic) died(ana, mob, dim)
                    // Ni con magia o grimorio de la otra ruta.
                    if (g.magic && code === 'MAG') {
                        died(ana, mob, dim, 'minecraft:player', true, 'irons_spellbooks:fire_magic')
                        if (g.holding) { mine.held = ['irons_spellbooks:netherite_spell_book']; died(ana, mob, dim, 'minecraft:player', true, damage); mine.held = [g.holding[0]] }
                    }
                    if (g.holding) { mine.held = []; died(ana, mob, dim, 'minecraft:player', true, damage); mine.held = [g.holding[0]] }
                    if (g.village) { mine.inVillage = false; died(ana, mob, dim, 'minecraft:player', true, damage); mine.inVillage = true }
                    // La revancha exige otro combate: el jefe que completa su propio desafío no vale aquí.
                    for (let tries = 0; g.other && tries < g.other.length && kept({c: c.id, name: g.name}) === 0; tries++) {
                        died(ana, 'entity.' + mob.replace(':', '.'), dim, 'minecraft:player', true, damage)
                    }
                    if (g.other && kept({c: c.id, name: g.name})) {
                        const victims = api('mc8ReadBooks')(storage, ana.uuid).books[code].victims
                        assert(!g.other.some(id => (victims[id] || []).some(v => victims[c.id].includes(v))), 'la revancha repitió un jefe')
                        continue
                    }
                    const before = kept({c: c.id, name: g.name})
                    if (before < g.count) ana.bar = ''
                    died(ana, 'entity.' + mob.replace(':', '.'), dim, g.arrow ? 'minecraft:arrow' : 'minecraft:player', true, damage)
                    if (before < g.count) assert(ana.bar.includes(`${g.name} ${before + 1}/${g.count}`), `${c.id} contador: ${ana.bar}`)
                } else if (g.kind === 'event') {
                    if (g.on === 'cast') api('mc8Tell')(ana, {...eventFor(g, n), id: 'irons_spellbooks', key: 'ajeno' + n})
                    api('mc8Tell')(ana, eventFor(g, n))
                } else if (g.kind === 'stat') {
                    const base = ((api('mc8ReadBooks')(storage, ana.uuid).books[code].base || {})[c.id] || {})[g.name] || 0
                    mine[g.stat] = (g.gain ? base : 0) + n + 1
                } else if (g.kind === 'worn') {
                    const all = [...new Set(mc8Items(c, g).map(e => e.id))]
                    mine.worn = all.slice(0, n + 1).map((id, i) => ({id, slot: g.mode === 'slots' ? 'ranura' + i : 'ranura'}))
                } else if (g.kind === 'build') {
                    mine.village.buildings.push({key: mine.village.id + ':' + n, type: (g.types || ['house'])[0], here: true, occupied: true})
                    // Un edificio que aparece sin el jugador dentro es ajeno y no cuenta.
                    mine.village.buildings.push({key: mine.village.id + ':ajeno' + n, type: (g.types || ['house'])[0], here: false, occupied: true})
                } else if (g.kind === 'place') {
                    // Romper y volver a poner el mismo bloque, o repetir posición, no suma.
                    put(ana, groups[g.distinct ? n : 0], ++x)
                    if (n === 0) { blocks.delete([x, 70, 0].join()); put(ana, groups[0], ++x); put(ana, groups[0], x) }
                } else {
                    const id = groups[g.each ? n : 0], amount = g.each || 1
                    if (g.kind === 'craft') ana.crafted[id] += amount
                    else {
                        ana.bag[id] = (ana.bag[id] || 0) + amount
                        // Un grupo ya reunido se conserva aunque se guarden los objetos.
                        if (g.each) { wait(); ana.bag[id] = 0 }
                    }
                }
            }
            wait()
            assert(full(), `${c.id} ${g.name} no se completó`)
            assert.match(ana.bar, /\d+\/\d+/, `${c.id} ${g.name} no mostró contador`)
        }
    }
    const levels = [...book.levels].reverse()
    for (const level of levels.slice(0, 3)) for (const c of level.challenges) if (!c.pending) perform(c)
    // Solo se cobran desafíos del nivel I que se completaron de paso, como las cámaras de Seguridad.
    const paid = Object.keys(api('mc8ReadBooks')(storage, ana.uuid).books[code].receipts)
    assert(paid.every(id => id.startsWith(code + '-I-')), 'cobró un nivel adelantado: ' + paid.join(', '))
    load()
    for (const c of levels[3].challenges) perform(c)
    // Requisitos de otros libros: el premio del nivel espera. Aquí se dan por cumplidos.
    const needs = book.levels.filter(l => l.needs)
    if (needs.length) {
        assert(prize()[0] < totals[code][0], 'cobró un nivel sin sus requisitos')
        assert.match(command(ana, 'libro', code), /requiere/)
        const option = needs[0].needs[0].split('|')[0].split(':').pop()
        assert.equal(api('mc8MissingNeeds')({books: {[option.split('-')[0]]: {receipts: {[option + '-bono']: {}}}}}, needs[0], {route: 'A'}).length, 0)
        assert.equal(api('mc8MissingNeeds')({books: {}}, needs[0], {route: 'A'}).length, 1)
        api('mc8RealNeeds = mc8MissingNeeds; mc8MissingNeeds = () => []')
        wait()
    }
    for (const g of deferred) {
        const c = book.levels.flatMap(l => l.challenges).find(c => c.goals.includes(g))
        perform({...c, goals: [g]})
    }
    if (pending.length) {
        assert(prize()[0] < totals[code][0])
        assert(command(ana, 'libro', code).includes(pending[0].pending))
        // Con el mod instalado, el resto del libro quedaría completo.
        for (const c of pending) perform(c)
    }
    assert.deepEqual(prize(), totals[code])
    wait(200)
    assert.deepEqual(prize(), totals[code])
    assert.equal(said.filter(m => /Maestría completa/.test(m)).length, 1)
    const tasks = [...ids].filter(id => id.startsWith(prefix) && !/(0000|FFFF|00C1|00C2)$/.test(id))
    const incomplete = tasks.filter(id => (ana.task.get(id) || 0) < (totalsById.get(id) || 1))
    assert.deepEqual(incomplete, [], 'tareas sin completar en FTB Quests')
    assert.equal(ana.task.size, tasks.length)
    assert.equal(beto.task.size, 0)

    // 4. Activación con un clic, verificador del juego y reinicio.
    completed[prefix + '0000000000']({getPlayer: () => beto})
    assert.match(beto.inbox.at(-1), /Libro activado/)
    if (filesB[code]) assert.equal(api('mc8ReadBooks')(storage, beto.uuid).books[code].route, 'A')
    if (code !== 'EXP') {
        online.splice(0, 1)
        if (book.levels.some(l => l.challenges.some(c => (c.goals || []).some(g => g.kind === 'hold')))) {
            const full = Array.from({length: 27}, (_, i) => 'prueba:relleno_' + i)
            for (const id of full) beto.bag[id] = 1
            assert.match(command(beto, 'verificar', code), /10 huecos libres/)
            for (const id of full) delete beto.bag[id]
        }
        assert.match(command(beto, 'verificar', code), /Verificación de/)
        wait(6000)
        assert(beto.inbox.some(m => /Sin fallos/.test(m)), beto.inbox.slice(-4).join('\n'))
        assert(Object.values(beto.bag).every(n => n === 0), 'el verificador dejó objetos')
        assert.equal(beto.dim, 'minecraft:overworld')
        const goalsOf = route => book.levels.flatMap(l => l.challenges.flatMap(c => c.goals || [])).filter(g => !g.route || g.route === route)
        assert.equal(beto.inbox.filter(m => /PENDIENTE/.test(m)).length, pending.length + goalsOf('A').filter(g => g.pending).length)
        const partial = pending.length || needs.length || goalsOf('A').some(g => g.pending || g.afterLevel)
        if (!partial) assert.match(command(beto, 'libro', code), new RegExp(totals[code].join(' CC y ')))
        if (book.routes) {
            // La ruta B con el verificador, desde cero. En los libros de ruta única hay que reiniciar.
            if (book.singleRoute) {
                assert.match(command(beto, 'libro', code), new RegExp('Ruta elegida: ' + book.routes.A))
                assert.match(command(beto, 'libro', openB), /Ya elegiste otra ruta/)
                assert.match(command(beto, 'verificar', code + ' B'), /Elegiste la ruta A/)
                const prefixB = [...ids].find(id => !id.startsWith(prefix)).slice(0, 6)
                completed[prefixB + '0000000000']({getPlayer: () => beto})
                assert.match(beto.inbox.at(-1), /Ya elegiste .*no cuenta/)
                assert.equal(api('mc8ReadBooks')(storage, beto.uuid).books[code].route, 'A')
                assert.equal([...beto.task.keys()].filter(id => id.startsWith(prefixB)).length, 0, 'marcó tareas de la otra ruta')
                command(beto, 'reiniciar', code)
                assert.equal(beto.task.size, 0)
                completed[prefixB + '0000000000']({getPlayer: () => beto})
                assert.match(beto.inbox.at(-1), /Libro activado/)
            } else { command(beto, 'reiniciar', code); command(beto, 'libro', code) }
            wait()
            beto.inbox.length = 0
            assert.match(command(beto, 'verificar', code + ' B'), /Verificación de/)
            wait(6000)
            assert(beto.inbox.some(m => /Sin fallos/.test(m)), 'ruta B: ' + beto.inbox.slice(-4).join('\n'))
            assert.equal(beto.inbox.filter(m => /PENDIENTE/.test(m)).length, goalsOf('B').filter(g => g.pending).length)
            assert(Object.values(beto.bag).every(n => n === 0), 'el verificador dejó objetos en la ruta B')
            if (book.singleRoute) {
                // Solo avanza el capítulo B, además de la elección, que está en el A.
                const own = [...ids].filter(id => !id.startsWith(prefix) && !/(0000|FFFF|FFFE|00C1|00C2)$/.test(id))
                const missing = own.filter(id => (beto.task.get(id) || 0) < (totalsById.get(id) || 1))
                assert.deepEqual(missing, [], 'tareas de la ruta B sin completar')
                assert.deepEqual([...beto.task.keys()].filter(id => id.startsWith(prefix)), [prefix + '0000010001'])
                // FTB Quests bloquea una activación cuando la otra se completa: ambas cuelgan de la misma elección.
                assert.equal(chapter.match(new RegExp('dependencies: \\["' + prefix + '0000010000"\\]', 'g')).length, 2)
                assert.match(chapter, /max_completable_dependents: 1/)
            }
            routes(code, book, api, storage)
        }
    }
    assert.match(command(beto, 'reiniciar', code), /reiniciado/)
    assert.equal(beto.task.size, 0)
    assert.match(command(beto, 'libro', openB), /Libro activado[\s\S]*Ganado: 0 CC/)
    wait()
    if (code === 'CON') {
        // Cortapiedras: el clic normal ya suma a la estadística; Mayús + clic no, y lo compensa el motor.
        const brick = 'minecraft:stone_bricks', start = beto.crafted[brick] || 0
        const made = () => (beto.crafted[brick] || 0) - start
        const step = () => { ticks.forEach(f => f({server})); tick++ }
        beto.bag = {'minecraft:stone': 0, [brick]: 5}
        const menu = beto.containerMenu = new Cutter(beto)
        menu.input = ['minecraft:stone', 40]; step()
        menu.input[1]--; menu.hand = [brick, 1]; beto.crafted[brick] = start + 1; step()
        assert.equal(made(), 1, 'el clic normal no se duplica')
        beto.bag[brick] += 1; menu.hand = null; step()
        assert.equal(made(), 1)
        beto.bag[brick] += 10; step()
        assert.equal(made(), 1, 'recoger ladrillos del suelo no cuenta')
        menu.input[1] -= 20; beto.bag[brick] += 20; step()
        assert.equal(made(), 21)
        beto.bag['minecraft:stone'] = 9; menu.input[1] = 10; step()
        // Gasta lo último y cierra en el mismo instante.
        menu.input = null; beto.bag[brick] += 10; beto.containerMenu = null; step(); step()
        assert.equal(made(), 31)
        beto.bag[brick] += 64; step()
        assert.equal(made(), 31)
        wait()
        assert.match(command(beto, 'libro', code), /ladrillos de piedra 31\/64/)
        command(beto, 'reiniciar', code); command(beto, 'libro', code); wait()
    }
    assert.match(command(beto, 'libro', code), /Ganado: 0 CC/)
    hooks(code, {beto, ana, storage, api, handlers, hurt, died, server, ticks, iterator, next: () => { tick++; ticks.forEach(f => f({server})) }})
    assert.deepEqual(errors, [])
    console.log(`OK · ${code} · ${book.name}: 16 desafíos, ${totals[code].join(' CC y ')} PG` +
        (pending.length ? `. Pendientes: ${pending.map(c => c.name).join(', ')}` : ''))
}
// Ganchos de los mods con eventos simulados: lo que llega del juego hasta el libro, con su comprobación al tick siguiente.
class Anvil { constructor() { this.slots = [null, null, null]; this.hand = null }
    getCarried() { return this.hand || NONE }
    getSlot(i) { return {getItem: () => this.slots[i] || NONE} } }
const NONE = {isEmpty: () => true}
const scroll = (id, level, n = 1, more = {}) => ({isEmpty: () => n <= 0, getId: () => 'irons_spellbooks:scroll', getCount: () => n, spells: {['irons_spellbooks:' + id]: level}, ...more})
function hooks(code, {beto, ana, storage, api, handlers, hurt, died, server, iterator, next}) {
    const world = new Map()
    const level = {getDimension: () => 'minecraft:overworld', hasChunk: () => true, getBlock: (x, y, z) => blockAt(x, y, z)}
    const stateOf = b => {
        const age = {getName: () => 'age', getPossibleValues: () => [0, 1, 2, 3]}
        return {getProperties: () => ({iterator: () => iterator(b.age === undefined ? [] : [age])}), getValue: () => b.age}
    }
    const blockAt = (x, y, z) => { const b = world.get(x) || {id: 'minecraft:air'}
        return {getId: () => b.id, getPos: () => ({getX: () => x, getY: () => y, getZ: () => z}), getLevel: () => level,
            getEntity: () => b.be || null, getBlockState: () => stateOf(b)} }
    const click = (name, x, held = 'minecraft:air') => handlers[name]({getEntity: () => beto, getItem: () => ({getId: () => held}), getBlock: () => blockAt(x, 70, 0)})
    const book = () => api('mc8ReadBooks')(storage, beto.uuid).books[code]
    const count = (id, name) => ((book().count || {})[id] || {})[name] || 0
    const tally = (id, name) => (book().tally || {})[id + ' ' + name] || {}
    const settle = () => { next(); next() }
    const talk = (target, hand = 'MAIN_HAND') => handlers.interacted({getEntity: () => beto, getHand: () => hand, getTarget: () => target})
    if (code === 'REL') {
        // Cofre natural: el botín aparece al abrirlo. El mismo cofre ya abierto no vuelve a contar.
        const chest = {table: 'minecraft:chests/buried_treasure', items: [], getLootTable() { return this.table ? {location: () => this.table} : null },
            getContainerSize() { return this.items.length }, getItem(i) { return {getId: () => this.items[i]} }}
        world.set(500, {id: 'minecraft:chest', be: chest})
        click('rightClicked', 500)
        chest.table = null
        chest.items = ['artifacts:lucky_scarf', 'minecraft:gold_ingot']
        settle()
        assert.equal(count('REL-I-03', 'cofre del tesoro enterrado'), 1)
        assert.equal(count('REL-I-02', 'artefacto o reliquia en botín natural'), 1)
        click('rightClicked', 500); settle()
        assert.equal(count('REL-II-01', 'contenedores naturales distintos'), 1)
    }
    if (code === 'BRU') {
        // Cosecha madura rota o recogida con clic. Inmadura no cuenta.
        world.set(600, {id: 'hexerei:belladonna_plant', age: 3})
        click('broken', 600); world.delete(600); settle()
        world.set(601, {id: 'hexerei:mandrake_plant', age: 3})
        click('rightClicked', 601); world.get(601).age = 0; settle()
        world.set(602, {id: 'hexerei:sage_crop', age: 1})
        click('broken', 602); world.delete(602); settle()
        assert.equal(count('BRU-II-02', 'plantas maduras cosechadas'), 2)
        assert.equal(tally('BRU-I-02', 'plantas cosechadas (16 de cada una)')['hexerei:belladonna_plant'], 1)
        // Cuervo domado tras darle de comer.
        const crow = {tame: false, getType: () => 'hexerei:crow', getUuid: () => 'cuervo-1', isTame() { return this.tame }, getOwnerUUID: () => beto.uuid}
        talk(crow); crow.tame = true; settle()
        assert.equal(count('BRU-III-01', 'cuervo domesticado'), 1)
    }
    if (code === 'SEG') {
        // El reforzador convierte un bloque colocado: cuenta como posición reforzada.
        const hit = (x, held) => { const hand = beto.getMainHandItem, place = beto.getLevel, own = beto.getLevel()
            beto.getMainHandItem = () => ({getId: () => held})
            beto.getLevel = () => Object.assign({}, own, {getBlock: blockAt, getDimension: level.getDimension, isClientSide: () => false})
            handlers.hit({getEntity: () => beto, getPos: () => ({getX: () => x, getY: () => 70, getZ: () => 0})})
            beto.getMainHandItem = hand; beto.getLevel = place }
        world.set(700, {id: 'minecraft:stone'})
        hit(700, 'securitycraft:universal_block_reinforcer_lvl1'); world.set(700, {id: 'securitycraft:reinforced_stone'}); settle()
        world.set(701, {id: 'minecraft:dirt'})
        hit(701, 'minecraft:stick'); world.set(701, {id: 'securitycraft:reinforced_stone'}); settle()
        assert.equal(count('SEG-I-02', 'posiciones reforzadas'), 1)
    }
    if (code === 'DIM') {
        // Beto daña al Slider y Ana lo remata: cuenta para los dos. Una criatura común no reparte.
        hurt['aether:slider']({getSource: () => ({getPlayer: () => beto}), getEntity: () => ({getUuid: () => 'jefe-1'})})
        died(ana, 'aether:slider', 'aether:the_aether', 'minecraft:player', true, 'minecraft:player_attack', 'jefe-1')
        assert.equal(count('DIM-I-02', 'Slider'), 1)
        assert.equal(hurt['minecraft:blaze'], undefined)
    }
    if (code === 'VID') {
        const villager = {getType: () => 'mca:female_villager', getUuid: () => 'aldeana-1',
            getVillagerBrain: () => ({getMemoriesForPlayer: p => ({getHearts: () => p === beto ? 12 : 0})})}
        talk(villager)
        assert.equal(Object.keys(tally('VID-I-01', 'aldeanos con los que hablaste')).length, 0, 'MCA no emite EntityInteract')
        for (const hand of ['MAIN_HAND', 'OFF_HAND']) handlers.villager({getEntity: () => beto, getHand: () => hand, getTarget: () => villager})
        assert.equal(Object.keys(tally('VID-I-01', 'aldeanos con los que hablaste')).length, 1)
        assert.equal(count('VID-I-02', 'aldeano con 10 corazones'), 1)
    }
    if (code === 'MAG') {
        // Arcane Anvil: entrada gastada y el mismo hechizo con más nivel en manos del jugador.
        const goal = ['MAG-IV-03', 'B · hechizos distintos mejorados en el Arcane Anvil'], old = beto.getInventory
        let bag = []
        beto.getInventory = () => ({getContainerSize: () => bag.length, getItem: i => bag[i]})
        const menu = beto.containerMenu = new Anvil()
        menu.slots[0] = scroll('firebolt', 1); next()
        menu.slots[0] = null; bag = [scroll('firebolt', 1)]; next()
        assert.equal(count(...goal), 0, 'retirar el pergamino sin mejorarlo no cuenta')
        menu.slots[0] = scroll('firebolt', 1); bag = []; next()
        bag = [scroll('firebolt', 4)]; next()
        assert.equal(count(...goal), 0, 'recoger un pergamino mejor con la pieza en la ranura no cuenta')
        bag = []; next()
        menu.slots[0] = null; menu.hand = scroll('firebolt', 2); next()
        assert.equal(count(...goal), 1)
        menu.hand = null; menu.slots[0] = scroll('firebolt', 2); next()
        menu.slots[0] = null; bag = [scroll('firebolt', 3)]; next()
        assert.equal(count(...goal), 1, 'el mismo hechizo no suma dos veces')
        menu.slots[0] = scroll('heal', 1, 3); next()
        menu.slots[0] = scroll('heal', 1, 2); bag.push(scroll('heal', 2)); next()
        assert.equal(count(...goal), 2)
        menu.slots[0] = scroll('fireball', 1, 1, {getId: () => 'irons_spellbooks:magehunter'}); next()
        menu.slots[0] = null; bag.push(scroll('fireball', 3, 1, {getId: () => 'irons_spellbooks:magehunter', improved: true})); beto.containerMenu = null; next()
        assert.equal(count(...goal), 3, 'objeto único mejorado y menú cerrado en el mismo instante')
        beto.getInventory = old
        for (let i = 0; i < 60; i++) next()
        assert(api('mc8Done')(book(), api('mc8Books').MAG.levels[3].challenges[2]))
        const tag = api('mc8CastTag')
        assert.equal(tag('ars_nouveau', ['ars_nouveau:glyph_projectile', 'ars_nouveau:glyph_harm']), 'ofensivo')
        assert.equal(tag('ars_nouveau', ['ars_nouveau:glyph_self', 'ars_nouveau:glyph_heal']), 'curacion')
        assert.equal(tag('ars_nouveau', ['ars_nouveau:glyph_self', 'ars_nouveau:glyph_blink']), 'utilidad')
        assert.equal(tag('irons_spellbooks', ['irons_spellbooks:fireball']), 'ofensivo')
        assert.equal(tag('irons_spellbooks', ['irons_spellbooks:greater_heal']), 'curacion')
        assert.equal(tag('irons_spellbooks', ['irons_spellbooks:teleport']), 'utilidad')
    }
}

// Ruta única en Magia y Noche. Vida permite mezclar.
function routes(code, book, api, storage) {
    const all = book.levels.flatMap(l => l.challenges)
    const routed = all.filter(c => c.goals.some(g => g.route))
    const state = {version: 1, books: {[code]: {at: 1, seen: {}, receipts: {}}}}, b = state.books[code]
    if (book.singleRoute) b.route = 'B'
    const finish = (c, route) => { if (!b.count) b.count = {}
        b.count[c.id] = {...b.count[c.id], ...Object.fromEntries(c.goals.filter(g => !g.route || g.route === route).map(g => [g.name, g.count]))}
        api('mc8BookVisit')(storage, 2, 'rutas', state, {biome: '', places: {}})
        return api('mc8Done')(b, c) }
    assert(finish(routed[0], 'B'))
    if (!book.singleRoute) return assert(finish(routed[1], 'A'), 'Vida debe permitir mezclar')
    assert(!finish(routed[1], 'A'), 'la ruta descartada no cuenta')
    const kinds = [...new Set(all.flatMap(c => c.goals.map(g => g.kind)))]
    assert(api('mc8OpenGoals')(code, b, kinds).every(o => o.goal.route !== 'A'))
    assert(!/[AB] · /.test(api('mc8BookStatus')(code, b, state)), 'el estado muestra la ruta descartada')
    assert(finish(routed[1], 'B'))
    // Un libro activado antes de que la ruta se eligiera al activar puede elegirla sin perder lo hecho.
    const old = {version: 1, books: {[code]: {at: 1, seen: b.seen, receipts: b.receipts}}}
    api('mc8Save')(storage, api('mc8BookKey')('viejo'), JSON.stringify(old))
    assert.match(api('mc8OpenBook')(storage, 3, code, 'viejo', null), /Elige una ruta/)
    assert.match(api('mc8OpenBook')(storage, 3, code + ' B', 'viejo', null), /Ruta elegida/)
    assert.equal(JSON.stringify(api('mc8ReadBooks')(storage, 'viejo').books[code].receipts), JSON.stringify(b.receipts))
    if (code === 'NOC') {
        const level = book.levels[2], missing = api('mc8RealNeeds'), name = api('mc8NeedName')
        const has = id => ({books: {[id.slice(0, 3)]: {receipts: {[id + '-bono']: {}}}}})
        assert.equal(missing(has('MAG-II'), level, {route: 'A'}).length, 0)
        assert.equal(missing(has('LCH-II'), level, {route: 'A'})[0], 'A:MAG-II')
        assert.equal(missing(has('LCH-II'), level, {route: 'B'}).length, 0)
        assert.equal(missing(has('MAG-II'), level, {route: 'B'})[0], 'B:LCH-II')
        assert.equal(missing(has('MAG-II'), level, {}).length, 1)
        assert.match(name(level.needs[0], book), /Magia y Alquimia II \(Vampiro\) o .+ II \(Cazador\)/)
    }
}

const wanted = process.argv[2] ? [process.argv[2].toUpperCase()] : Object.keys(totals)
assert(wanted.every(code => totals[code]), 'Uso: node dev/probar_libros.cjs [' + Object.keys(totals).join('|') + ']')
wanted.forEach(run)
