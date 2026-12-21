// Verifica cada libro completo con el servidor simulado. Uso: node dev/probar_libros.cjs [EXP|LCH|CON|ING|MAG|BRU|REL|SEG|NOC|DIM|VID|CAZ|MIN|AGR|GAS|HER]
// Comprueba premios, niveles, tareas de FTB Quests, reinicio y el comando /mcdev verificar. No carga Minecraft.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const marcador = require('./simular_marcador.cjs')
const root = path.join(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'kubejs/server_scripts/mistral_dev.js'), 'utf8')
const snbt = file => fs.readFileSync(path.join(root, 'config/ftbquests/quests', file), 'utf8')
// Totales de F4-D02 §1 y §2 por rama. Los libros con mods, del Libro de Maestrías v0.2. Los cinco últimos, del documento v0.4.
const totals = {EXP: [230000, 318], LCH: [300000, 332], CON: [210000, 310], ING: [360000, 326], MAG: [320000, 328], BRU: [360000, 334],
    REL: [305000, 328], SEG: [320000, 312], NOC: [295000, 316], DIM: [390000, 322], VID: [230000, 308],
    CAZ: [280000, 318], MIN: [300000, 322], AGR: [250000, 322], GAS: [250000, 314], HER: [280000, 324]}
const files = {EXP: 'exploracion', LCH: 'lucha', CON: 'construccion', ING: 'ingenieria', MAG: 'magia_ars', BRU: 'brujeria', REL: 'reliquias',
    SEG: 'seguridad', NOC: 'noche_vampiro', DIM: 'jefes', VID: 'vida', CAZ: 'caza', MIN: 'mineria', AGR: 'agricultura', GAS: 'gastronomia', HER: 'herreria'}
// Capítulo de la ruta B en los libros de ruta única.
const filesB = {MAG: 'magia_iron', NOC: 'noche_cazador'}
// Caracteres de la fuente de iconos del TAB, que también se instala en los clientes.
const fontProviders = JSON.parse(fs.readFileSync(path.join(root, 'kubejs/assets/kubejs/font/maestrias.json'), 'utf8')).providers
const fontChars = new Set(fontProviders.flatMap(p => p.chars))
// Las imágenes propias de la fuente (recortes de los iconos 3D) deben existir y medir 16×16.
for (const p of fontProviders.filter(p => p.file.startsWith('kubejs:'))) {
    const png = fs.readFileSync(path.join(root, 'kubejs/assets/kubejs/textures', p.file.slice('kubejs:'.length)))
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [16, 16], p.file)
}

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
    const storage = {contains: k => values.has(k), getString: k => values.get(k) || '', putString: (k, v) => values.set(k, v), remove: k => values.delete(k)}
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
        'net.minecraft.network.chat.Component': {literal: text => text}, 'net.minecraft.world.inventory.SmithingMenu': Smithing, 'vectorwing.farmersdelight.common.block.entity.container.CookingPotMenu': Pot,
        'net.minecraft.world.item.ProjectileWeaponItem': Bow, 'net.minecraft.world.item.Equipable': Armor,
        'net.minecraft.core.BlockPos': class { constructor(...at) { this.at = at } }, 'net.minecraft.core.component.DataComponents': {TRIM: 'trim', FOOD: 'food'},
        'net.minecraft.world.inventory.StonecutterMenu': Cutter, 'net.minecraft.core.registries.Registries': {ITEM: 'item', BLOCK: 'block', STRUCTURE: 'structure', BIOME: 'biome'},
        'net.minecraft.core.registries.BuiltInRegistries': {ITEM: registry, BLOCK: registry, ENTITY_TYPE: {'containsKey(net.minecraft.resources.ResourceLocation)': () => true,
            'get(net.minecraft.resources.ResourceLocation)': id => ({create: () => beast(id)})}},
        'net.minecraft.stats.Stats': {ITEM_CRAFTED: 'crafted'}, 'java.util.Collections': {max: list => Math.max(...list)},
        'net.minecraft.resources.ResourceLocation': {parse: x => x}, 'net.minecraft.tags.TagKey': {create: (r, id) => id}}
    const blocks = new Map()
    // Animal de la prueba de cría: el juego atribuye el nacimiento a quien lo puso en celo.
    const beast = id => ({getType: () => id, setPos() {}, setInLove(p) { this.lover = p }, spawnChildFromBreeding(_, mate) { breed(this.lover, id) }})
    const breed = (p, id, canceled = false) => native['net.neoforged.neoforge.event.entity.living.BabyEntitySpawnEvent']({getCausedByPlayer: () => p,
        isCanceled: () => canceled, getParentA: () => ({getType: () => id})})
    // Bloque del mundo simulado: 'mod:bloque' o 'mod:bloque[age=3]'. Los cultivos tienen age de 0 a 3.
    const blockOf = (level, x, y, z) => {
        const text = blocks.get([x, y, z].join()) || 'minecraft:air', id = text.split('[')[0]
        const own = Object.fromEntries((text.match(/\[(.*)\]/) || ['', ''])[1].split(',').filter(Boolean).map(p => p.split('=')))
        if (api('mc8CropOf')[id] && !api('mc8Stems')[id]) own.age = own.age || 0
        return {getId: () => id, getPos: () => ({getX: () => x, getY: () => y, getZ: () => z}), getLevel: () => level, getEntity: () => null,
            getBlockState: () => ({getProperties: () => ({iterator: () => iterator(Object.keys(own).map(name => ({getName: () => name, getPossibleValues: () => [0, 1, 2, 3]})))}),
                getValue: property => own[property.getName()]})}
    }
    let native = {}
    // Como en Minecraft 1.21, un comando lanzado desde otro comando espera a que este termine.
    let queued = null
    let api, commands, ticks, handlers, completed, totalsById
    const server = {registryAccess: () => null, getPersistentData: () => storage, tell: m => said.push(m), getTickCount: () => tick,
        getPlayerList: () => ({getPlayers: () => ({size: () => online.length, get: i => online[i]})}), runCommandSilent: text => queued ? queued.push(text) : execute(text)}
    function player(name) {
        const p = {connection: {send() {}}, name, uuid: 'id-' + name, dim: 'minecraft:overworld', biome: 'minecraft:badlands', spot: null, inbox: [], crafted: {}, bag: {}, done: new Set(), creative: true, task: new Map()}
        const level = {isClientSide: () => false, getDimension: () => p.dim, dimension: p.dim, hasChunk: () => true,
            getBlock: (x, y, z) => blockOf(level, x, y, z), getServer: () => server,
            registryAccess: () => ({registryOrThrow: () => registry}),
            structureManager: () => ({hasAnyStructureAt: () => !!p.spot, ...Object.fromEntries(['net.minecraft.tags.TagKey', 'net.minecraft.world.level.levelgen.structure.Structure']
                .map(t => [`getStructureWithPieceAt(net.minecraft.core.BlockPos,${t})`, (_, id) => ({isValid: () => !!p.spot && p.spot[0] === id.replace('#', ''), getChunkPos: () => ({x: p.spot[1], z: 0})})]))})}
        p.gameMode = {destroyBlock: pos => { handlers.broken({getEntity: () => p, getBlock: () => blockOf(level, ...pos.at)}); blocks.delete(pos.at.join()) }}
        Object.assign(p, {getMainHandItem: () => NONE, getUuid: () => p.uuid, getServer: () => server, getLevel: () => level, isSpectator: () => false, isPlayer: () => true, isFake: () => false,
            isCreative: () => p.creative, tell: m => p.inbox.push(String(m)), setStatusMessage: m => { p.bar = String(m) }, getBlock: () => ({getBiomeId: () => p.biome}), getGameProfile: () => ({getName: () => name}),
            blockPosition: () => 0, getX: () => 0.5, getY: () => 64, getZ: () => 0.5, isAdvancementDone: id => p.done.has(id),
            getStats: () => ({getItemsCrafted: id => p.crafted[id] || 0}), refreshTabListName() { p.tabs = (p.tabs || 0) + 1 },
            getInventory: () => { const list = Object.entries(p.bag).filter(([, n]) => n > 0)
                return {getContainerSize: () => 41, setChanged() {},
                    add: stack => { if (Object.keys(p.bag).filter(k => p.bag[k] > 0).length >= 36) return false
                        p.bag[stack.getId()] = (p.bag[stack.getId()] || 0) + stack.getCount(); stack.shrink(stack.getCount()); return true },
                    getItem: i => ({isEmpty: () => !list[i], getId: () => list[i][0], getCount: () => list[i][1],
                        shrink: n => { assert(n <= list[i][1]); p.bag[list[i][0]] -= n; list[i][1] -= n }})} }})
        return p
    }
    // KubeJS: getDirectEntity() no existe, se llama getImmediate(). La víctima tiene un UUID nuevo en cada baja.
    let victims = 0
    const died = (p, type, dim = p.dim, direct = 'minecraft:player', monster = true, damage = 'minecraft:player_attack', id = 'victima-' + ++victims, more = {}) =>
        handlers.death({getSource: () => ({getPlayer: () => p, getImmediate: () => ({getType: () => direct, isPlayer: () => direct === 'minecraft:player',
                getWeaponItem: () => more.weapon || null}), typeHolder: () => ({getRegisteredName: () => damage})}),
            getEntity: () => ({getType: () => type, getUuid: () => id, getServer: () => server, getOwnerUUID: () => more.owner || null, isMonster: () => monster,
                getLevel: () => ({getDimension: () => dim, structureManager: () => ({hasAnyStructureAt: () => false})}), blockPosition: () => 0})})
    const put = (p, id, x) => { blocks.set([x, 70, 0].join(), id)
        handlers.placed({getEntity: () => p, getLevel: p.getLevel, getBlock: () => blockOf(p.getLevel(), x, 70, 0)}) }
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
        if (/^execute positioned \S+ \S+ \S+ run kill @e\[type=minecraft:\w+,distance=\.\.1\]$/.test(text)) return
        if (text === 'kill @e[tag=mc8_prueba]') return void (mobs = [])
        if (/^kill @e\[tag=mc8_flecha\]$/.test(text)) return void (arrow = false)
        if ((m = text.match(/^execute as @e\[tag=mc8_prueba\] run damage @s 100000 (minecraft:generic_kill by|minecraft:arrow by \S+ from|irons_spellbooks:fire_magic by|ars_nouveau:spell by) \S+$/))) {
            const bow = m[1].includes('arrow')
            assert.equal(arrow, bow)
            for (const mob of mobs.splice(0)) died(who, mob, who.dim, bow ? 'minecraft:arrow' : 'minecraft:player', true, m[1].split(' ')[0], undefined, {weapon: bow && BOW})
            return
        }
        if (marcador.ignored(text)) return
        throw Error('Comando no previsto: ' + text)
    }
    const FTBQuests = {getObject: (_, id) => ({getMaxProgress: () => totalsById.get(id) || 1}), getServerDataFromPlayer: p => ({
        isCompleted: id => (p.task.get(id) || 0) >= (totalsById.get(id) || 1), getTaskProgress: id => p.task.get(id) || 0,
        addProgress: (id, n) => { assert(ids.has(id), 'tarea inexistente ' + id); p.task.set(id, Math.min(totalsById.get(id) || 1, (p.task.get(id) || 0) + n)) },
        reset: id => { assert(ids.has(id), 'capítulo inexistente ' + id); for (const task of [...p.task.keys()]) if (task.startsWith(id.slice(0, 6))) p.task.delete(task) }})}
    let hurt
    function load() {
        ticks = []; handlers = {}; native = {}; completed = {}; totalsById = new Map(); hurt = {}
        const node = name => ({name, children: {}, requires(f) { this.check = f; return this }, executes(f) { this.fn = f; return this }, then(c) { this.children[c.name] = c; return this }})
        const arg = {create() {}, getResult: (ctx, key) => ctx.input[key]}
        const context = vm.createContext({Date: {now: () => now}, console: {error: e => errors.push(e), info: e => logs.push(e)},
            EntityEvents: {beforeHurt() {}, afterHurt: (type, f) => { if (f) hurt[type] = f }, death: (a, b) => { if (!b) handlers.death = a }},
            BlockEvents: Object.fromEntries(['placed', 'rightClicked', 'broken'].map(n => [n, f => { handlers[n] = f }])),
            ItemEvents: {crafted() {}, entityInteracted: f => { handlers.interacted = f }}, NativeEvents: {onEvent: (...a) => { const f = a.pop(), type = a.pop(); native[type] = f; if (/LeftClickBlock$/.test(type)) { assert.equal(a[0], 'highest'); handlers.hit = f } if (/EntityInteractSpecific$/.test(type)) handlers.villager = f }}, Java: {loadClass: n => classes[n] || marcador.classes[n] || n}, FTBQuests,
            Item: {of: (id, count = 1) => ({getId: () => id, getCount: () => count, isEmpty: () => count <= 0, shrink(n) { count -= n },
                onCraftedBy: (_, p, n) => { p.crafted[id] = (p.crafted[id] || 0) + n }})},
            FTBQuestsEvents: {completed: (id, f) => { completed[id] = f }, customTask: (id, f) => f({setMaxProgress: n => { if ([...ids].some(i => i.slice(0, 6) === id.slice(0, 6))) assert(ids.has(id), 'total de una tarea inexistente ' + id); totalsById.set(id, n) }})},
            ServerEvents: {tick: f => ticks.push(f), commandRegistry: f => f({commands: {literal: node, argument: node}, arguments: {STRING: Object.assign({}, arg, {getResult: (...a) => { const v = arg.getResult(...a); assert.doesNotMatch(String(v), /\s/, 'STRING acepta una sola palabra'); return v }}), GREEDY_STRING: arg}, register: t => { commands = t }})}})
        vm.runInContext(source, context)
        api = name => vm.runInContext(name, context)
        // Las lecturas de mods no existen fuera del juego: se sustituyen por jugador, como hace el verificador.
        Object.assign(api('mc8Fake'), fake)
    }
    const command = (p, verb, text) => { const own = commands.children[verb]
        const run = fn => { queued = []; try { fn() } finally { const later = queued; queued = null; later.forEach(execute) } }
        if (own.fn && !Object.keys(own.children).length) { run(() => own.fn({source: {getPlayerOrException: () => p}})); return p.inbox.at(-1) }
        const leaf = Object.values(own.children)[0]
        run(() => leaf.fn({source: {getPlayerOrException: () => p}, input: {[leaf.name]: text}})); return p.inbox.at(-1) }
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
            key: 'k' + n, villager: 'v' + n, profession: 'p' + n, crop: 'c' + n, mineral: 'm' + n, species: 's' + n}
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
                    const had = (api('mc8ReadBooks')(storage, ana.uuid).books[code].tally || {})[c.id + ' ' + g.name] || {}
                    const mob = g.each && g.by !== 'dim' ? g.mobs.find(m => !had[m]) || g.mobs[0] : g.mobs[0]
                    const damage = g.magic ? 'ars_nouveau:spell' : 'minecraft:player_attack'
                    // Mascotas con dueño, cuerpo a cuerpo y un tridente no valen donde se piden fauna libre o arco.
                    if (g.wild) died(ana, mob, dim, 'minecraft:player', false, damage, undefined, {owner: 'alguien'})
                    if (g.bow) { died(ana, mob, dim); died(ana, mob, dim, 'minecraft:trident', false, damage, undefined, {weapon: TRIDENT}) }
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
                    died(ana, 'entity.' + mob.replace(':', '.'), dim, g.arrow || g.bow ? 'minecraft:arrow' : 'minecraft:player', !g.wild, damage, undefined, {weapon: g.bow && BOW})
                    if (before < g.count) {
                        assert.equal(kept({c: c.id, name: g.name}), before + 1, `${c.id} ${g.name} no avanzó de uno en uno`)
                        // La barra muestra tres contadores como máximo.
                        assert(ana.bar.split(' §7· ').length === 3 || ana.bar.includes(`${g.name} ${before + 1}/${g.count}`), `${c.id} contador: ${ana.bar}`)
                    }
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
        // El aviso nombra lo que falta de verdad: primero el nivel anterior; si está completo, el otro libro.
        const depth = book.levels.indexOf(needs[0]), held = needs[0].challenges[0], before = `${code}-${(book.levels[depth - 1] || {}).name}-bono`
        const why = receipts => api('mc8WaitsFor')(code, {receipts, route: 'A'}, {books: {}}, held)
        if (depth) assert.equal(why({}), 'el nivel anterior')
        assert.equal(why({[before]: {}}), needs[0].needs.map(n => api('mc8NeedName')(n.split('|').filter(o => !o.includes(':') || o[0] === 'A').join('|'), book)).join(' y '))
        // Lo retenido se paga entero, y una sola vez, al cumplir los requisitos.
        if (!deferred.length && !pending.length) {
            const held = JSON.parse(JSON.stringify(api('mc8ReadBooks')(storage, ana.uuid))), mine = held.books[code]
            assert.equal(api('mc8Award')(code, mine, 1, held).length, 0)
            const exact = needs.flatMap(l => l.needs).map(n => n.split('|')[0].split(':').pop())
            for (const id of exact) held.books[id.split('-')[0]] = {receipts: {}}
            assert.equal(api('mc8Award')(code, mine, 1, held).length, 0, 'basta con activar el otro libro')
            for (const id of exact) held.books[id.split('-')[0]].receipts[id + '-bono'] = {}
            const paid = api('mc8Award')(code, mine, 1, held)
            assert.equal(prize()[0] + paid.reduce((n, r) => n + r.cc, 0), totals[code][0])
            assert.equal(prize()[1] + paid.reduce((n, r) => n + r.pg, 0), totals[code][1])
            assert.equal(api('mc8Award')(code, mine, 1, held).length, 0, 'pagó dos veces')
        }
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

    // Monedero: recibió cada premio una vez y un recibo repetido no suma, aunque se reinicie el libro.
    const wallet = p => api('mc8ReadWallet')(storage, p.uuid)
    assert.deepEqual([wallet(ana).cc, wallet(ana).pg], totals[code])
    for (const id of Object.keys(wallet(ana).paid)) assert.equal(api('mc8Credit')(storage, ana.uuid, id, 5, 5), false, 'pagó dos veces ' + id)
    assert.match(command(ana, 'titulo', 'ninguno'), /ya no muestra/)
    const tab = () => JSON.parse(api('mc8TabName')(storage, ana.uuid, 'ana'))
    const pgText = {text: ' ' + totals[code][1] + ' PG', color: 'aqua'}
    assert.deepEqual(tab(), ['', {text: 'ana'}, pgText])
    assert.match(command(ana, 'titulo', code.toLowerCase()), /se muestra/)
    const icon = api('mc8TabIcon')(code, api('mc8ReadBooks')(storage, ana.uuid).books[code].route)
    assert(fontChars.has(icon), 'falta el icono de ' + code + ' en la fuente')
    assert.deepEqual(tab(), ['', {text: 'ana'}, {text: ' [', color: 'gold'}, {text: icon, font: 'kubejs:maestrias', color: 'white'},
        {text: ' 4]', color: 'gold'}, pgText])
    assert.match(command(beto, 'titulo', code), /que tengas activa/)
    assert(ana.tabs > 0)
    // Casino: cupo, colores, inventario lleno y cobro limitado a lo que el jugador puso.
    if (code === 'HER') {
        const chips = ['roja', 'azul', 'verde', 'morada'].map(c => 'kubejs:ficha_' + c)
        for (const id of chips) items.add(id)
        const bagOf = id => ana.bag[id] || 0
        assert.equal(api('mc8ChipRoom')(storage, wallet(ana)), totals[code][0], 'todo el saldo')
        assert.match(command(ana, 'fichas', String(totals[code][0] + 1000)), new RegExp('alcanza para ' + totals[code][0]))
        assert.match(command(ana, 'fichas', '15500'), /múltiplo de 1000/)
        assert.match(command(ana, 'fichas', '4000 azul'), /múltiplo de 5000/)
        assert.match(command(ana, 'fichas', '1000 dorada'), /Colores/)
        const full = Array.from({length: 36}, (_, i) => 'prueba:lleno_' + i)
        for (const id of full) ana.bag[id] = 1
        assert.match(command(ana, 'fichas', '1000'), /huecos libres/)
        for (const id of full) delete ana.bag[id]
        assert.equal(wallet(ana).cc, totals[code][0], 'cobró sin entregar fichas')
        assert.match(command(ana, 'fichas', '15000'), /1 roja, 1 azul/)
        assert.match(command(ana, 'fichas', '3000 morada'), /3 morada/)
        assert.deepEqual(chips.map(bagOf), [1, 1, 0, 3])
        assert.equal(wallet(ana).cc, totals[code][0] - 18000)
        assert.equal(api('mc8ChipRoom')(storage, wallet(ana)), totals[code][0] - 18000)
        // Ganancias del casino: por ahora también se cobran. El monedero anota lo que entra y sale.
        ana.bag['kubejs:ficha_roja'] += 2
        assert.match(command(ana, 'cobrar', ''), /Cobraste §e38000 CC/)
        assert.deepEqual(chips.map(bagOf), [0, 0, 0, 0])
        assert.equal(wallet(ana).cc, totals[code][0] + 20000)
        assert.match(command(ana, 'cobrar', ''), /No llevas fichas/)
        assert.equal(wallet(ana).earned, totals[code][0], 'el casino sumó al histórico')
        assert.equal(wallet(ana).pg, totals[code][1])
        assert.match(command(ana, 'fichas', '2000 verde'), /1 verde/)
        assert.match(command(beto, 'cobrar', ''), /No llevas fichas/)
        assert.match(api('mc8Balance')(storage, ana.uuid), /cambiaste 20000 CC a fichas y cobraste 38000/)
        assert.equal(wallet(ana).log.length, 4)
        for (const id of chips) delete ana.bag[id]
    }

    // 4. Activación con un clic, verificador del juego y reinicio.
    completed[prefix + '0000000000']({getPlayer: () => beto})
    assert.match(beto.inbox.at(-1), /Libro activado/)
    if (filesB[code]) assert.equal(api('mc8ReadBooks')(storage, beto.uuid).books[code].route, 'A')
    if (code !== 'EXP') {
        online.splice(0, 1)
        if (code === 'MIN' || code === 'AGR') {
            beto.getMainHandItem = () => BOW
            assert.match(command(beto, 'verificar', code), /mano principal/)
            beto.getMainHandItem = () => NONE
        }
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
        assert.deepEqual([wallet(beto).cc, wallet(beto).pg], [0, 0], 'el verificador pagó al monedero')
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
    if (OFFICES[code]) {
        wait(); beto.inbox.length = 0
        OFFICES[code]({beto, ana, storage, values, api, died, breed, blocks, blockOf, server, reload: load, put, native: () => native, broken: e => handlers.broken(e),
            clicked: e => handlers.rightClicked(e), wait, step: () => { tick++; now += 50; ticks.forEach(f => f({server})) }})
    }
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
class Bow {}
class Armor {}
const BOW = {isEmpty: () => false, getId: () => 'minecraft:bow', getItem: () => new Bow()}, TRIDENT = {isEmpty: () => false, getItem: () => ({})}
// Pila con componentes para los menús y el yunque.
const pile = (id, n = 1, more = {}) => ({isEmpty: () => n <= 0, getId: () => id, getCount: () => n, isDamaged: () => (more.damage || 0) > 0,
    getDamageValue: () => more.damage || 0, getItem: () => more.armor ? new Armor() : {isValidRepairItem: (_, with_) => with_.getId() === more.fix},
    'get(net.minecraft.core.component.DataComponentType)': name => name === 'food' ? more.food || null
        : more.trim ? {pattern: () => ({getRegisteredName: () => more.trim[0]}), material: () => ({getRegisteredName: () => more.trim[1]})} : null})
class Menu { constructor(size) { this.slots = Array(size).fill(NONE); this.hand = NONE }
    getCarried() { return this.hand }
    getSlot(i) { return {getItem: () => this.slots[i]} } }
class Smithing extends Menu { constructor() { super(4) } }
class Pot extends Menu { constructor() { super(9) } }

// Oficios: del hecho real simulado por el juego hasta el contador del libro.
const counter = (t, p, id, name) => (((t.api('mc8ReadBooks')(t.storage, p.uuid).books[id.slice(0, 3)] || {}).count || {})[id] || {})[name] || 0
const bagged = (p, list) => { p.getInventory = () => ({getContainerSize: () => list.length, getItem: i => list[i]}) }
const OFFICES = {
    CAZ(t) {
        const cows = () => counter(t, t.beto, 'CAZ-I-01', 'vacas')
        t.died(null, 'minecraft:cow', 'minecraft:overworld')
        t.died(t.ana, 'minecraft:cow')
        t.died(t.beto, 'minecraft:zombie')
        assert.equal(cows(), 0, 'contó una muerte ajena o ambiental')
        t.died(t.beto, 'minecraft:cow', undefined, 'minecraft:player', false)
        assert.equal(cows(), 1)
        const kinds = () => counter(t, t.beto, 'CAZ-III-04', 'especies distintas')
        assert.equal(kinds(), 1)
        t.died(t.beto, 'minecraft:cow', undefined, 'minecraft:player', false)
        assert.equal(kinds(), 1, 'repetir especie sumó variedad')
        t.died(t.beto, 'minecraft:arrow', undefined, 'minecraft:player', false)
        t.died(t.beto, 'minecraft:parrot', undefined, 'minecraft:arrow', false, undefined, undefined, {weapon: BOW})
        assert.equal(counter(t, t.beto, 'CAZ-IV-03', 'animales con arco o ballesta'), 1)
    },
    MIN(t) {
        const {beto, ana, blocks, storage} = t
        const level = beto.getLevel(), coal = () => counter(t, beto, 'MIN-I-01', 'menas de carbón')
        const spot = (x, id) => { if (id) blocks.set([x, 70, 0].join(), id); return t.blockOf(level, x, 70, 0) }
        const dig = (x, p = beto, real = true) => { t.broken({getEntity: () => p, getBlock: () => spot(x)}); if (real) blocks.delete([x, 70, 0].join()) }
        const marks = () => [...t.values.keys()].filter(k => k.includes('_puestos_')).length
        const ore = 'minecraft:coal_ore'
        assert.equal(marks(), 0)
        // Natural: cuenta una vez y se guarda al segundo. Cancelada por otro mod: no cuenta.
        spot(-900, ore); dig(-900); t.wait(40)
        assert.equal(coal(), 1)
        spot(-901, ore); dig(-901, beto, false); t.wait(40)
        assert.equal(coal(), 1, 'contó una rotura cancelada')
        dig(-901); t.wait(40)
        assert.equal(coal(), 2)
        // Colocada por él o por otro jugador: no cuenta, tampoco tras reiniciar el servidor. La marca se borra al romper.
        t.put(beto, ore, -902); t.put(ana, ore, -903)
        assert.equal(marks(), 1)
        t.reload()
        dig(-902); dig(-903); t.wait(40)
        assert.equal(coal(), 2, 'contó menas colocadas')
        assert.equal(marks(), 0, 'quedaron marcas')
        spot(-902, ore); dig(-902); t.wait(40)
        assert.equal(coal(), 3, 'una posición limpia vuelve a contar')
        // Variante de mod y pizarra. La máquina en nombre de un jugador no suma, pero borra la marca.
        spot(-904, 'undergarden:depthrock_coal_ore'); dig(-904)
        spot(-905, 'minecraft:deepslate'); dig(-905); t.wait(40)
        assert.equal(coal(), 4)
        assert.equal(counter(t, beto, 'MIN-III-03', 'bloques de pizarra profunda'), 1)
        assert.equal(counter(t, beto, 'MIN-IV-04', 'menas naturales'), 4, 'la pizarra no suma en el total de menas')
        t.put(beto, ore, -906); dig(-906, {...beto, isFake: () => true}); t.wait(40)
        assert.equal(marks(), 0)
        // Dos variantes del mismo mineral son un solo tipo.
        for (const [x, id] of [[-910, 'create:zinc_ore'], [-911, 'create:deepslate_zinc_ore'], [-912, 'occultism:silver_ore']]) { spot(x, id); dig(x) }
        t.wait(40)
        assert.equal(counter(t, beto, 'MIN-III-04', 'minerales de mods distintos'), 2)
        // Pistón: empuja dos menas, la segunda colocada. La marca viaja; si no hay movimiento, se queda.
        const at = x => ({getX: () => x, getY: () => 70, getZ: () => 0, toShortString: () => x + ', 70, 0'})
        const push = (list, move) => {
            const event = {getLevel: () => ({...level, isClientSide: () => false}), isCanceled: () => false, getPos: () => at(-921),
                getStructureHelper: () => ({resolve: () => true, getPushDirection: () => ({getStepX: () => 1, getStepY: () => 0, getStepZ: () => 0}),
                    getToPush: () => ({size: () => list.length, get: i => at(list[i])})})}
            const fire = name => t.native()['net.neoforged.neoforge.event.level.PistonEvent$' + name](event)
            fire('Pre'); if (move) move(); fire('Post')
        }
        const placed = x => t.api('mc8IsPlaced')(storage, t.api('mc8Spot')('minecraft:overworld', x, 70, 0))
        spot(-920, ore); t.put(beto, ore, -919)
        push([-920, -919])
        assert(placed(-919) && !placed(-918), 'un pistón que no arrastra movió la marca')
        push([-920, -919], () => { blocks.delete('-920,70,0'); spot(-918, ore) })
        assert(!placed(-919) && placed(-918), 'la marca no siguió al bloque')
        const before = coal()
        dig(-919); dig(-918); t.wait(40)
        assert.equal(coal(), before + 1, 'solo cuenta la natural')
        assert.equal(marks(), 0)
        // Posiciones negativas y alturas extremas no chocan dentro del chunk.
        const seen = new Set()
        for (let x = 0; x < 16; x++) for (let z = 0; z < 16; z++) for (const y of [-64, 0, 319]) seen.add(t.api('mc8Spot')('a', x - 16, y, z - 16).mark)
        assert.equal(seen.size, 768)
    },
    AGR(t) {
        const {beto, ana, blocks} = t, level = beto.getLevel()
        const count = (id, name) => counter(t, beto, id, name)
        const cut = (x, id) => { blocks.set([x, 70, 0].join(), id); t.broken({getEntity: () => beto, getBlock: () => t.blockOf(level, x, 70, 0)}); blocks.delete([x, 70, 0].join()); t.wait(2) }
        cut(-800, 'minecraft:wheat[age=3]'); cut(-801, 'minecraft:wheat[age=2]')
        assert.equal(count('AGR-I-01', 'trigo maduro'), 1, 'contó trigo inmaduro')
        // Clic derecho que cosecha y deja la planta: una sola vez. Un clic sin efecto no cuenta.
        blocks.set('-802,70,0', 'farmersdelight:tomatoes[age=3]')
        const click = () => t.clicked({getEntity: () => beto, getItem: () => pile('minecraft:air', 0), getBlock: () => t.blockOf(level, -802, 70, 0)})
        click(); t.wait(2)
        assert.equal(count('AGR-III-04', 'cultivos de mods'), 0)
        click(); click(); blocks.set('-802,70,0', 'farmersdelight:tomatoes[age=0]'); t.wait(2)
        assert.equal(count('AGR-III-04', 'cultivos de mods'), 1)
        // El tomate de cuerda es la misma especie.
        cut(-803, 'farmersdelight:tomatoes_on_rope[age=3]'); cut(-804, 'farmersdelight:onions[age=3]')
        assert.equal(count('AGR-II-03', 'cultivos de mods distintos'), 2)
        // Calabaza: colocada, junto a un tallo que mira a otro lado y unida al suyo.
        const pumpkins = () => count('AGR-II-02', 'calabazas cultivadas')
        cut(-805, 'minecraft:pumpkin')
        blocks.set('-807,70,0', 'minecraft:attached_pumpkin_stem[facing=west]'); cut(-806, 'minecraft:pumpkin')
        blocks.set('-807,70,0', 'minecraft:pumpkin_stem[age=3]'); cut(-806, 'minecraft:pumpkin')
        assert.equal(pumpkins(), 0, 'contó una calabaza colocada')
        blocks.set('-807,70,0', 'minecraft:attached_pumpkin_stem[facing=east]'); cut(-806, 'minecraft:pumpkin')
        assert.equal(pumpkins(), 1)
        // Cría: ajena, sin autor o cancelada no cuenta.
        t.breed(null, 'minecraft:cow'); t.breed(ana, 'minecraft:cow'); t.breed(beto, 'minecraft:cow', true)
        assert.equal(count('AGR-I-04', 'crías nacidas'), 0)
        for (const id of ['minecraft:cow', 'minecraft:cow', 'minecraft:pig']) t.breed(beto, id)
        assert.equal(count('AGR-I-04', 'crías nacidas'), 3)
        assert.equal(count('AGR-III-02', 'especies criadas'), 2)
    },
    GAS(t) {
        const {beto} = t, foods = () => counter(t, beto, 'GAS-III-03', 'alimentos distintos consumidos')
        const eat = (p, stack) => t.native()['net.neoforged.neoforge.event.entity.living.LivingEntityUseItemEvent$Finish']({getEntity: () => p, getItem: () => stack})
        eat({isPlayer: () => false}, pile('minecraft:apple', 1, {food: {}}))
        eat(beto, pile('minecraft:potion'))
        assert.equal(foods(), 0, 'contó una poción o un animal')
        for (const id of ['apple', 'apple', 'bread']) eat(beto, pile('minecraft:' + id, 1, {food: {}}))
        assert.equal(foods(), 2)
        // Olla: con clic normal suma la estadística; con Mayús la completa el motor. Lo que saca una tolva o llega de otro no cuenta.
        const stew = 'farmersdelight:beef_stew', old = beto.getInventory, start = beto.crafted[stew] || 0, made = () => (beto.crafted[stew] || 0) - start
        const bag = []; bagged(beto, bag)
        const pot = beto.containerMenu = new Pot()
        pot.slots[8] = pile(stew, 9); t.step()
        pot.slots[8] = pile(stew, 8); pot.hand = pile(stew, 1); beto.crafted[stew] = start + 1; t.step()
        assert.equal(made(), 1, 'duplicó el clic normal')
        bag.push(pile(stew, 1)); pot.hand = NONE; t.step()
        assert.equal(made(), 1)
        pot.slots[8] = pile(stew, 5); t.step()
        assert.equal(made(), 1, 'contó lo que sacó una tolva')
        bag.push(pile(stew, 2)); t.step()
        assert.equal(made(), 1, 'contó un plato recibido')
        pot.slots[8] = pile(stew, 2); bag.push(pile(stew, 3)); t.step()
        assert.equal(made(), 4)
        // Saca lo último y cierra en el mismo instante.
        pot.slots[8] = NONE; bag.push(pile(stew, 2)); beto.containerMenu = null; t.step(); t.step()
        assert.equal(made(), 6)
        beto.getInventory = old
    },
    HER(t) {
        const {beto} = t, count = (id, name) => counter(t, beto, id, name)
        t.native()['net.neoforged.neoforge.event.entity.player.PlayerEnchantItemEvent']({getEntity: () => beto, getEnchantedItem: () => pile('minecraft:book')})
        assert.equal(count('HER-II-03', 'objetos encantados'), 1)
        const anvil = (left, right, output) => t.native()['net.neoforged.neoforge.event.entity.player.AnvilRepairEvent']({getEntity: () => beto,
            getLeft: () => left, getRight: () => right, getOutput: () => output})
        const pick = damage => pile('minecraft:iron_pickaxe', 1, {damage, fix: 'minecraft:iron_ingot'}), ingot = pile('minecraft:iron_ingot')
        const fixed = () => count('HER-III-03', 'herramientas reparadas')
        anvil(pick(50), NONE, pick(50)); anvil(pick(50), NONE, NONE)
        anvil(pick(50), pile('minecraft:enchanted_book'), pick(50)); anvil(pick(50), pile('minecraft:enchanted_book'), NONE)
        anvil(pile('minecraft:iron_helmet', 1, {damage: 50, armor: true}), ingot, pile('minecraft:iron_helmet'))
        anvil(pick(0), pick(50), pick(0))
        assert.equal(fixed(), 0, 'contó renombrar, encantar o reparar armadura')
        anvil(pick(50), ingot, pick(10)); anvil(pick(50), ingot, NONE); anvil(pick(50), pick(80), NONE)
        assert.equal(fixed(), 3, 'reparar, con clic o con Mayús')
        // Herrería: adorno y mejora a netherita sacados con Mayús, que el juego no suma.
        const old = beto.getInventory, bag = [], trims = () => count('HER-III-01', 'patrones de adorno distintos')
        bagged(beto, bag)
        const menu = beto.containerMenu = new Smithing()
        const set = (...slots) => { menu.slots = slots; t.step() }, chest = (...trim) => pile('minecraft:iron_chestplate', 1, trim.length ? {trim} : {})
        const coast = pile('minecraft:coast_armor_trim_smithing_template'), gold = pile('minecraft:gold_ingot')
        set(coast, chest(), gold, chest('minecraft:coast', 'minecraft:gold'))
        set(NONE, NONE, NONE, NONE)
        assert.equal(trims(), 0, 'retirar la plantilla sin aplicarla no cuenta')
        set(coast, chest(), gold, chest('minecraft:coast', 'minecraft:gold'))
        bag.push(chest('minecraft:coast', 'minecraft:gold')); set(NONE, NONE, NONE, NONE)
        assert.equal(trims(), 1)
        set(coast, chest(), gold, chest('minecraft:coast', 'minecraft:iron'))
        menu.hand = chest('minecraft:coast', 'minecraft:iron'); set(NONE, NONE, NONE, NONE); menu.hand = NONE
        assert.equal(trims(), 1, 'el mismo patrón con otro material no suma')
        // Subir a netherita una pieza adornada con otro patrón no aplica un adorno nuevo. Sí cuenta la mejora.
        const netherite = 'minecraft:netherite_chestplate', start = beto.crafted[netherite] || 0
        const upgrade = pile('minecraft:netherite_upgrade_smithing_template'), worn = id => pile(id, 1, {trim: ['minecraft:wild', 'minecraft:gold']})
        set(upgrade, worn('minecraft:diamond_chestplate'), pile('minecraft:netherite_ingot'), worn(netherite))
        bag.push(worn(netherite)); set(NONE, NONE, NONE, NONE)
        assert.equal(trims(), 1, 'la mejora contó como adorno')
        assert.equal((beto.crafted[netherite] || 0) - start, 1)
        // Recibir una pieza de netherita con la mesa abierta no cuenta.
        bag.push(worn(netherite)); t.step()
        assert.equal(beto.crafted[netherite] - start, 1)
        set(coast, chest(), gold, pile('minecraft:iron_chestplate', 1, {trim: ['minecraft:wild', 'minecraft:gold']}))
        bag.push(chest('minecraft:wild', 'minecraft:gold')); menu.slots = [NONE, NONE, NONE, NONE]; beto.containerMenu = null; t.step(); t.step()
        assert.equal(trims(), 2, 'sacar y cerrar en el mismo instante')
        // Adornar una pieza ya hecha no la fabrica: con clic el juego la suma y se descuenta; con Mayús no se acredita.
        const made = beto.crafted[netherite], plain = pile(netherite), trimmed = pile(netherite, 1, {trim: ['minecraft:coast', 'minecraft:gold']})
        beto.containerMenu = menu
        set(coast, plain, gold, trimmed)
        beto.crafted[netherite]++; menu.hand = trimmed; set(NONE, NONE, NONE, NONE); menu.hand = NONE
        assert.equal(beto.crafted[netherite], made, 'adornar con clic contó como fabricar')
        set(coast, plain, gold, trimmed)
        bag.push(trimmed); set(NONE, NONE, NONE, NONE)
        assert.equal(beto.crafted[netherite], made, 'adornar con Mayús contó como fabricar')
        beto.containerMenu = null; t.step()
        beto.getInventory = old
        t.wait()
        assert.equal(count('HER-IV-01', 'peto de netherita'), 1)
    }
}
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
