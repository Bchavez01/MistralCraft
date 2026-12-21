// Guardado por partes, carrera de bioma y libro de Exploración, con el servidor simulado.
// El almacenamiento imita el límite de Minecraft: al guardar, un texto de más de 65.535 bytes queda vacío.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const {randomUUID} = require('node:crypto')
const marcador = require('./simular_marcador.cjs')
const source = fs.readFileSync(path.join(__dirname, '../kubejs/server_scripts/mistral_dev.js'), 'utf8')
let now = 1000, tick = 0
const values = new Map(), said = [], online = [], errors = [], logs = []
const storage = {contains: k => values.has(k), getString: k => values.get(k) || '', putString: (k, v) => values.set(k, v)}
const known = new Set(['minecraft:cherry_grove', 'minecraft:desert'])
const server = {getPersistentData: () => storage, tell: m => said.push(m), runCommandSilent() {}, getTickCount: () => tick,
    getPlayerList: () => ({getPlayers: () => ({size: () => online.length, get: i => online[i]})}),
    registryAccess: () => ({registryOrThrow: () => ({'containsKey(net.minecraft.resources.ResourceLocation)': id => known.has(id)})})}
const classes = {'net.minecraft.core.registries.Registries': {BIOME: 'biome', STRUCTURE: 'structure'},
    'net.minecraft.resources.ResourceLocation': {parse: x => x},
    'net.minecraft.tags.TagKey': {create: (registry, id) => { assert.equal(registry, 'structure'); return '#' + id }}}
function player(name, op = false) {
    const p = {name, op, biome: 'minecraft:desert', spot: null, spectator: false, inbox: [], connection: {send() {}}}
    const level = {isClientSide: () => false, // KubeJS expone dimension como propiedad, no como método.
        dimension: 'minecraft:overworld', getDimension: () => 'minecraft:overworld',
        registryAccess: () => ({registryOrThrow: () => ({'get(net.minecraft.resources.ResourceLocation)': id => id})}),
        structureManager: () => ({hasAnyStructureAt: () => !!p.spot,
            'getStructureWithPieceAt(net.minecraft.core.BlockPos,net.minecraft.tags.TagKey)': at,
            'getStructureWithPieceAt(net.minecraft.core.BlockPos,net.minecraft.world.level.levelgen.structure.Structure)': at})}
    // p.spot: [estructura o etiqueta, x, z] del lugar que pisa el jugador.
    const at = (_, id) => ({isValid: () => !!p.spot && p.spot[0] === id, getChunkPos: () => ({x: p.spot[1], z: p.spot[2]})})
    Object.assign(p, {getUuid: () => 'id-' + name, getServer: () => server, getLevel: () => level, blockPosition: () => 0,
        isSpectator: () => p.spectator, isPlayer: () => true, isFake: () => false, tell: m => p.inbox.push(m),
        getBlock: () => ({getBiomeId: () => p.biome}), getGameProfile: () => ({getName: () => name}), refreshTabListName() {}})
    return p
}
let root, api, ticks = [], onBook = {}
const onTick = event => ticks.forEach(f => f(event))
// FTB Quests simulado: una tarea solo avanza si se completó la activación, como en el libro real.
const marks = new Map()
const FTBQuests = {getServerDataFromPlayer: p => {
    if (!marks.has(p.name)) marks.set(p.name, new Set())
    const done = marks.get(p.name)
    return {isCompleted: id => done.has(id), addProgress: (id, n) => {
        assert(quests.has(id), 'tarea inexistente ' + id)
        assert.equal(n, 1)
        if (id !== '4D43010000000001' && !done.has('4D43010000000001')) return false
        done.add(id)
        return true
    }}
}}
const quests = new Set([...fs.readFileSync(path.join(__dirname, '../config/ftbquests/quests/chapters/exploracion.snbt'), 'utf8')
    .matchAll(/id: "([0-9A-F]{16})"/g)].map(m => m[1]))
function load() {
    ticks = []
    const node = name => ({name, children: {}, requires(f) { this.check = f; return this },
        executes(f) { this.fn = f; return this }, then(c) { this.children[c.name] = c; return this }})
    const arg = {create() {}, getResult: (ctx, key) => ctx.input[key]}
    const context = vm.createContext({Date: {now: () => now}, console: {error: e => errors.push(e), info: e => logs.push(e)},
        EntityEvents: {beforeHurt() {}, afterHurt() {}, death() {}}, ItemEvents: {crafted() {}, entityInteracted() {}}, NativeEvents: {onEvent() {}},
        Java: {loadClass: n => classes[n] || marcador.classes[n] || n}, FTBQuests,
        FTBQuestsEvents: {completed: (id, f) => { onBook[id] = f }, customTask() {}}, BlockEvents: {placed() {}, rightClicked() {}, leftClicked() {}, broken() {}},
        ServerEvents: {tick: f => ticks.push(f), commandRegistry: f => f({commands: {literal: node, argument: node},
            arguments: {STRING: arg, GREEDY_STRING: arg}, register: t => { root = t }})}})
    vm.runInContext(source, context)
    api = name => vm.runInContext(name, context)
}
function restart() {
    for (const [k, v] of values) if (Buffer.byteLength(v) > 65535) values.set(k, '')
    load()
}
function command(p, verb, text) {
    const branch = root.children[verb]
    if (branch.check && !branch.check({hasPermission: n => p.op && n <= 2})) return 'denegado'
    const leaf = Object.values(branch.children)[0]
    leaf.fn({source: {getPlayerOrException: () => p}, input: {[leaf.name]: text}})
    return p.inbox.at(-1)
}
function wait(ticks = 20) { for (let i = 0; i < ticks; i++) { tick++; now += 50; onTick({server}) } }
load()

// 1. Guardado: partes, acentos, reducción, compatibilidad y detección de pérdidas.
const save = (k, t) => api('mc8Save')(storage, k, t), read = k => api('mc8Load')(storage, k)
for (const text of ['corto', 'ñ€'.repeat(60000), 'a'.repeat(20001), '']) {
    if (!text) continue
    save('x', text)
    restart()
    assert.equal(read('x'), text)
}
values.set('viejo', 'b'.repeat(50000))
assert.equal(read('viejo').length, 50000)
save('viejo', 'c'.repeat(50000))
assert.equal(read('viejo'), 'c'.repeat(50000))
values.set('viejo#1', '')
assert.throws(() => read('viejo'), /incompleto/)
values.set('vacio', '')
assert.throws(() => read('vacio'), /vacío/)
assert.equal(read('inexistente'), '')

// 2. Estados grandes reales: CTR-21 con 40 jugadores y Ars con 3.000 lanzamientos de un solo hechizo.
const labs = api('mc8Labs')
const craftId = (labs['CTR-21'].publish(storage, now, 'CTR-21', 'op'), labs['CTR-21'].peek(storage).id)
for (let p = 0; p < 40; p++) {
    const id = randomUUID()
    labs['CTR-21'].activate(storage, now, craftId, id)
    for (let i = 0; i < 64; i++) api('mc8CountCraft')(storage, now, id, 1)
}
labs['MAG-I-04'].publish(storage, now, 'MAG-I-04', 'op')
const magicId = labs['MAG-I-04'].peek(storage).id
labs['MAG-I-04'].activate(storage, now, magicId, 'mago')
const token = randomUUID()
for (let i = 0; i < 3000; i++) api('mc8Cast')(storage, now, 'mago', 'ars', 'glifo', magicId, randomUUID())
api('mc8Cast')(storage, now, 'mago', 'ars', 'glifo', magicId, token)
api('mc8Cast')(storage, now, 'mago', 'ars', 'glifo', magicId, token)
restart()
const crafted = api('mc8Labs')['CTR-21'].read(storage)
assert.equal(Object.keys(crafted.publications[craftId].receipts).length, 40)
assert(JSON.stringify(crafted).length > 65535)
const ars = api('mc8Labs')['MAG-I-04'].read(storage).publications[magicId].participants.mago.routes.ars
assert.equal(ars.casts, 3001)
assert.equal(Object.keys(ars.evidence).length, 64)

// 3. Carrera de bioma: permisos, validación, participación automática y salida previa.
const admin = player('admin', true), [ana, beto, caro, dani] = ['ana', 'beto', 'caro', 'dani'].map(n => player(n))
online.push(ana, beto, caro, dani)
assert.equal(command(ana, 'bioma', 'cherry_grove'), 'denegado')
assert.match(command(admin, 'bioma', 'cerezos_falsos'), /No existe/)
for (const bad of ['desert 0', 'desert 61', 'desert x', 'desert 5 5', 'a:b:c']) assert.match(command(admin, 'bioma', bad), /Uso/)
assert.match(command(admin, 'publicar', 'CTR-01'), /mcdev bioma/)
const cherry = 'minecraft:cherry_grove'
ana.biome = cherry
// F4-D04 §1: 48 h entre carreras.
const race = () => {
    now += 48 * 3600000
    return command(admin, 'bioma', 'cherry_grove 5').match(/Publicada (\S+)/)[1]
}
const first = race()
assert.match(command(beto, 'activar', first), /no requiere activación/)
assert.match(command(admin, 'bioma', 'desert'), /Ya está activa/)
wait()
assert.match(command(ana, 'estado', first), /0\/3.*sin premio/)
ana.biome = 'minecraft:desert'; wait()
restart()
ana.biome = cherry; wait(40)
assert.match(command(ana, 'estado', first), /1\/3.*6000 CC y 5 PG/)
beto.spectator = true; beto.biome = cherry; wait()
assert.match(command(ana, 'estado', first), /1\/3/)
beto.spectator = false; wait()
caro.biome = cherry; wait()
assert.match(command(caro, 'estado', first), /completed.*3\/3.*6000 CC/)
assert.match(command(admin, 'bioma', 'desert'), /48 h entre carreras/)
dani.biome = cherry; wait()
assert.match(command(dani, 'estado', first), /sin premio/)
assert.equal(said.filter(m => /encontró el bioma/.test(m)).length, 3)

// Cuatro llegadas en el mismo muestreo quedan retenidas sin premio.
for (const p of online) p.biome = 'minecraft:desert'
assert.match(command(admin,'bioma','cherry_grove 5'), /48 h/)
now += 48 * 3600000
const second = race(); wait()
for (const p of online) p.biome = cherry
wait()
assert.match(command(ana, 'estado', second), /held.*0\/3.*empate en revisión: ana, beto, caro, dani.*sin premio/)
// Vencimiento y cancelación.
now += 48 * 3600000
const third = race(); now += 300000; wait()
assert.match(said.at(-1), /terminó por tiempo/)
assert.match(command(ana, 'estado', third), /expired/)
now += 48 * 3600000
const fourth = race()
assert.equal(command(ana, 'cancelar', fourth), 'denegado')
assert.match(command(admin, 'cancelar', fourth), /Contrato cancelado/)

// 4. Libro de Exploración: solo cuenta tras activarlo y cada jugador lleva el suyo.
const go = (p, biome) => { p.biome = 'minecraft:' + biome; wait() }
go(ana, 'plains')
ana.biome = 'minecraft:desert'
assert.match(command(ana, 'libro', 'nada'), /disponibles: EXP/)
assert.match(command(ana, 'libro', 'exp'), /activado[\s\S]*0 CC/)
go(ana, 'sunflower_plains'); go(ana, 'forest')
restart()
assert.doesNotMatch(command(ana, 'libro', 'EXP'), /Hecho/)
go(ana, 'river')
assert.match(command(ana, 'libro', 'EXP'), /Hecho[\s\S]*2550 CC y 3 PG/)
const village = '#minecraft:village'
ana.biome = 'minecraft:badlands'
ana.spot = [village, 4, 9]; wait(60)
assert.match(command(ana, 'libro', 'EXP'), /aldea 1\/2/)
ana.spot = [village, 40, 9]; wait(); ana.spot = null
assert.match(command(ana, 'libro', 'EXP'), /5950 CC y 8 PG/)
for (const b of ['beach', 'deep_ocean', 'taiga', 'birch_forest']) go(ana, b)
assert.match(said.at(-1), /ana.*completó Exploración y Aventura · Nivel I/)
// 2.550 + 3.400 + 2.550 + 3.400 + 3.100 = 15.000 CC, el total del nivel en F4-D02.
assert.match(command(ana, 'libro', 'EXP'), /15000 CC y 21 PG/)
for (const b of ['plains', 'forest', 'river']) go(ana, b)
assert.match(command(ana, 'libro', 'EXP'), /15000 CC y 21 PG/)
assert.match(command(beto, 'libro', 'EXP'), /activado[\s\S]* 0 CC/)
// 5. FTB Quests refleja el motor: 1 activación, 9 objetivos, el nivel completo y los 4 requisitos que abre en el nivel II.
assert.equal(marks.get('ana').size, 15)
// Niveles II a IV. Adelantar niveles bloqueados registra el avance y retiene el premio.
const visit = (p, id, x) => { p.biome = 'minecraft:badlands'; p.spot = ['minecraft:' + id, x, 0]; wait(); p.spot = null }
visit(ana, 'stronghold', 1)
assert.match(ana.inbox.at(-1), /El último secreto del mundo.*nivel anterior/)
visit(ana, 'ancient_city', 2)
// En el libro visible la misión sigue incompleta: falta el requisito del nivel anterior.
assert(marks.get('ana').has('4D43010400040001') && !marks.get('ana').has('4D430104000400F0'))
assert.match(command(ana, 'libro', 'EXP'), /Premio pendiente.*El último secreto[\s\S]*15000 CC y 21 PG/)
go(ana, 'deep_dark'); go(ana, 'mushroom_fields'); visit(ana, 'monument', 3)
assert.doesNotMatch(command(ana, 'libro', 'EXP'), /Nivel IV · completo/)
for (const b of ['desert', 'windswept_savanna', 'ice_spikes', 'snowy_taiga']) go(ana, b)
visit(ana, 'ruined_portal_nether', 4)
assert.match(command(ana, 'libro', 'EXP'), /\[ \] Vestigios/)
visit(ana, 'ruined_portal_swamp', 5)
ana.spot = ['#minecraft:shipwreck', 6, 0]; wait(); ana.spot = null
// 15.000 + 40.000 del nivel II. El IV sigue retenido.
assert.match(command(ana, 'libro', 'EXP'), /Nivel II · completo[\s\S]*55000 CC y 67 PG/)
for (const b of ['jungle', 'bamboo_jungle', 'grove', 'frozen_peaks', 'lush_caves', 'dripstone_caves']) go(ana, b)
visit(ana, 'desert_pyramid', 7); visit(ana, 'desert_pyramid', 7)
assert.match(command(ana, 'libro', 'EXP'), /pirámide 1\/2/)
restart()
visit(ana, 'desert_pyramid', 8)
// La segunda pirámide cierra el nivel III y libera el IV y la maestría: total de F4-D03 §2.
assert.match(command(ana, 'libro', 'EXP'), /Nivel IV · completo[\s\S]*230000 CC y 318 PG/)
assert.match(said.at(-1), /Maestría completa/)
const before = [said.length, ana.inbox.length]
visit(ana, 'stronghold', 9); wait(100)
assert.deepEqual([said.length, ana.inbox.length], before)
// Todas las tareas del capítulo quedan marcadas: ninguna sobra ni falta respecto del motor.
const tasks = [...quests].filter(id => !/(0000|FFFF|00C1|00C2)$/.test(id))
assert.deepEqual([...marks.get('ana')].sort(), tasks.sort())
// Las recompensas visibles suman lo mismo que paga el motor.
const lang = fs.readFileSync(path.join(__dirname, '../config/ftbquests/quests/lang/en_us.snbt'), 'utf8')
const total = unit => [...lang.matchAll(new RegExp(`reward\\.4D4301.*"([\\d.]+) ${unit}"`, 'g'))]
    .reduce((sum, m) => sum + Number(m[1].replaceAll('.', '')), 0)
assert.deepEqual([total('CC'), total('PG')], [230000, 318])
assert(logs.some(l => /ana · EXP-II-03 portal en ruinas/.test(l)))
wait(100)
assert.deepEqual([...marks.get('beto')], ['4D43010000000001'])
const click = p => onBook['4D43010000000000']({getPlayer: () => p})
click(caro)
assert.match(caro.inbox.at(-1), /Libro activado/)
const told = caro.inbox.length
click(caro); click(null)
assert.equal(caro.inbox.length, told)
go(caro, 'plains')
assert(marks.get('caro').has('4D43010100010001') && marks.get('caro').size === 2)
assert.equal(marks.get('dani'), undefined)
assert.deepEqual(errors, [])

// 6. Recorrido automático: un mundo simulado donde cada sitio está en una coordenada X propia.
const sites = new Map(), eva = player('eva', true)
let nextX = 0
const site = data => { nextX += 1600; sites.set(nextX, data); return nextX }
const at = x => ({getX: () => x, getY: () => 70, getZ: () => 0, 'offset(int,int,int)': dx => at(x + dx)})
const pair = (a, b) => ({getFirst: () => a, getSecond: () => b})
const missing = new Set(['minecraft:grove'])
Object.assign(classes, {'java.util.ArrayList': function () { const l = []; return {add: v => l.push(v), list: l} },
    'net.minecraft.core.HolderSet': {'direct(java.util.List)': l => l.list}})
const registry = {'get(net.minecraft.resources.ResourceLocation)': id => id, wrapAsHolder: id => id, getOrCreateTag: t => [t]}
Object.assign(eva.getLevel(), {registryAccess: () => ({registryOrThrow: () => registry}),
    findClosestBiome3d: test => {
        for (const id of ['plains','forest','river','beach','ocean','taiga','birch_forest','desert','savanna','snowy_plains','snowy_taiga',
            'jungle','bamboo_jungle','grove','jagged_peaks','lush_caves','dripstone_caves','mushroom_fields','deep_dark'].map(b => 'minecraft:' + b)) {
            if (test({getRegisteredName: () => id}) && !missing.has(id)) return pair(at(site({biome: id})))
        }
        return null
    },
    // La búsqueda sin desvío devuelve siempre el mismo lugar: obliga a encontrar un segundo distinto.
    getChunkSource: () => ({getGenerator: () => ({findNearestMapStructure: (_, set, from) => {
        const far = from.getX() !== eva.x, key = set[0] + far
        const old = [...sites].find(([, s]) => s.key === key)
        return pair(at(old ? old[0] : site({key, spot: set[0]})), {'value()': () => set[0]})
    }})}),
    'getChunk(int,int)': x => ({getStartForStructure: () => ({isValid: () => true,
        getPieces: () => ({get: () => ({getBoundingBox: () => ({getCenter: () => at(x * 16)})})})})})})
Object.assign(eva, {x: 0, creative: false, isCreative: () => eva.creative, getX: () => eva.x, getY: () => 64, getZ: () => 0, blockPosition: () => at(eva.x)})
server.runCommandSilent = text => {
    if (marcador.ignored(text)) return
    const [, uuid, x] = text.match(/^execute in minecraft:overworld run tp (\S+) (\S+) \S+ \S+$/)
    assert.equal(uuid, 'id-eva')
    eva.x = Number(x)
    const here = sites.get(Math.floor(eva.x)) || {}
    eva.biome = here.biome || 'minecraft:badlands'
    eva.spot = here.spot ? [here.spot, Math.floor(eva.x) >> 4, 0] : null
}
online.push(eva)
assert.equal(command(ana, 'verificar', 'EXP'), 'denegado')
assert.match(command(eva, 'verificar', 'EXP'), /creativo/)
eva.creative = true
assert.match(command(eva, 'verificar', 'EXP'), /Activa primero/)
command(eva, 'libro', 'EXP')
assert.match(command(eva, 'verificar', 'EXP'), /28 objetivos/)
assert.match(command(eva, 'verificar', 'EXP'), /en marcha/)
wait(3000)
assert(eva.inbox.some(m => /FALLO.*arboleda de montaña.*6\.400/.test(m)))
assert.match(eva.inbox.at(-1), /27 de 28 correctos. Fallaron: Conquistador de las alturas · arboleda de montaña/)
assert.equal(eva.x, 0)
missing.clear()
assert.match(command(eva, 'verificar', 'EXP'), /de 1 objetivos/)
wait(200)
assert.match(eva.inbox.at(-1), /1 de 1 correctos. Sin fallos/)
assert.match(command(eva, 'libro', 'EXP'), /230000 CC y 318 PG/)
assert.match(command(eva, 'verificar', 'EXP'), /no tiene objetivos pendientes/)
assert.deepEqual(errors, [])
console.log('OK · guardado por partes, estados grandes, carrera de bioma y libro de Exploración completo.')
