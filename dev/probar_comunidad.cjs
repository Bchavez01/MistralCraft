// Comunidad (dev/src/29_comunidad.js): estadísticas, perfiles, votos de contratos, mercado y web/comunidad.json,
// con el servidor simulado.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const {classes} = require('./simular_marcador.cjs')
const source = fs.readFileSync(path.join(__dirname, '../kubejs/server_scripts/mistral_dev.js'), 'utf8')
let now = 1000000, tick = 0
const values = new Map(), online = [], errors = [], written = []
const storage = {contains: k => values.has(k), getString: k => values.get(k) || '', putString: (k, v) => values.set(k, v)}
const iter = list => ({iterator: () => { let i = 0; return {hasNext: () => i < list.length, next: () => list[i++]} }})

// Estadísticas de Minecraft simuladas: un contador por jugador.
function BlockItem() {}
const item = (id, kind) => Object.assign(kind === 'block' ? Object.create(BlockItem.prototype) : {},
    {getDescriptionId: () => id, components: () => ({has: c => c === 'FOOD' && kind === 'food'})})
const stone = item('block.minecraft.stone', 'block'), bread = item('item.minecraft.bread', 'food'), pick = item('item.minecraft.iron_pickaxe')
const used = [stone, bread, pick].map(i => ({key: 'used:' + i.getDescriptionId(), getValue: () => i}))
const stats = {}
const Stats = {CUSTOM: {get: name => 'custom:' + name}, PLAY_TIME: 'play_time', DEATHS: 'deaths', MOB_KILLS: 'mob_kills',
    WALK_ONE_CM: 'walk', SPRINT_ONE_CM: 'sprint', BOAT_ONE_CM: 'boat',
    BLOCK_MINED: iter(['mined:stone', 'mined:dirt']), ITEM_USED: iter(used), ENTITY_KILLED: {get: type => 'killed:' + type}}
Object.assign(classes, {'net.minecraft.stats.Stats': Stats,
    'net.minecraft.core.registries.BuiltInRegistries': {ENTITY_TYPE: {getOptional: id => ({isPresent: () => /wither|ender_dragon|ignis/.test(id), get: () => id})}},
    'net.minecraft.resources.ResourceLocation': {parse: s => s},
    'net.minecraft.world.item.BlockItem': BlockItem,
    'net.minecraft.core.component.DataComponents': {FOOD: 'FOOD'},
    'dev.latvian.mods.kubejs.util.JsonIO': {parseRaw: t => JSON.parse(t), write: (file, json) => written.push([file, json])}})
const counter = name => ({'getValue(net.minecraft.stats.Stat)': stat => (stats[name] || {})[typeof stat === 'string' ? stat : stat.key] || 0})

const server = {registryAccess: () => 'registros', getPersistentData: () => storage, tell() {}, getTickCount: () => tick, runCommandSilent() {},
    isDedicatedServer: () => true, getPlayerCount: () => online.length, getMaxPlayers: () => 15,
    getPlayerList: () => ({getPlayerByName: n => online.find(p => p.name === n) || null, getPlayers: () => ({size: () => online.length, get: i => online[i]}),
        getPlayerStats: p => counter(p.name)})}
function player(name, op = false) {
    const p = {name, op, inbox: []}
    return Object.assign(p, {getUuid: () => 'uuid-' + name, getServer: () => server, tell: m => p.inbox.push(m), refreshTabListName() {},
        hasPermissions: n => op && n <= 2, getLevel: () => ({isClientSide: () => false}), isPlayer: () => true, isFake: () => false,
        getGameProfile: () => ({getName: () => name, getProperties: () => ({get: () => iter([])})})})
}
const node = name => ({name, children: {}, requires(f) { this.check = f; return this },
    executes(f) { this.fn = f; return this }, then(c) { this.children[c.name] = c; return this }})
const arg = {create() {}, getResult: (ctx, key) => ctx.input[key]}
const ticks = [], events = {}
let root
const context = vm.createContext({Date: {now: () => now}, console: {error: e => errors.push(e), info() {}},
    EntityEvents: {beforeHurt() {}, afterHurt() {}, death() {}}, ItemEvents: {crafted() {}, entityInteracted() {}},
    NativeEvents: {onEvent: (type, f) => { (events[type] = events[type] || []).push(f) }},
    Java: {loadClass: n => classes[n] || n}, BlockEvents: {placed() {}, rightClicked() {}, leftClicked() {}, broken() {}},
    ServerEvents: {tick: f => ticks.push(f), commandRegistry: f => f({commands: {literal: node, argument: node},
        arguments: {STRING: arg, GREEDY_STRING: arg}, register: tree => { root = tree }})}})
vm.runInContext(source, context)
const api = name => vm.runInContext(name, context)
function command(actor, verb, value) {
    const branch = root.children[verb]
    const src = {hasPermission: n => actor.op && n <= 2, getPlayerOrException: () => actor}
    if (branch.check && !branch.check(src)) return 'denegado'
    const leaf = Object.values(branch.children)[0]
    if (leaf) leaf.fn({source: src, input: {[leaf.name]: value}})
    else branch.fn({source: src})
    return actor.inbox.at(-1)
}
const fire = (name, p) => events['net.neoforged.neoforge.event.entity.player.PlayerEvent$' + name].forEach(f => f({getEntity: () => p}))
const json = value => JSON.parse(JSON.stringify(value))
const admin = player('admin', true), ana = player('Ana'), beto = player('beto')

// 1. Perfil y estadísticas: al entrar se guarda nick, conexión y la foto de sus estadísticas de Minecraft.
stats.Ana = {'custom:play_time': 72000 * 12.5, 'custom:deaths': 3, 'custom:mob_kills': 410, 'custom:walk': 1234567, 'custom:sprint': 500000,
    'custom:boat': 265433, 'mined:stone': 900, 'mined:dirt': 100, 'used:block.minecraft.stone': 640, 'used:item.minecraft.bread': 37,
    'used:item.minecraft.iron_pickaxe': 999, 'killed:minecraft:wither': 1, 'killed:minecraft:ender_dragon': 2, 'killed:cataclysm:ignis': 1}
online.push(ana, beto, admin)
fire('PlayerLoggedInEvent', ana)
let profiles = json(api('mc8ReadProfiles')(storage))
assert.deepEqual(profiles['uuid-Ana'].stats, {horas: 12.5, muertes: 3, bajas: 410, km: 20, minados: 1000, colocados: 640, comidos: 37, jefes: 4})
assert.equal(profiles['uuid-Ana'].nombre, 'Ana')
assert.equal(profiles['uuid-Ana'].visto, now)
fire('PlayerLoggedInEvent', beto)
fire('PlayerLoggedInEvent', admin)
// La foto se renueva por turnos, un conectado cada 10 s.
stats.Ana['custom:deaths'] = 4
for (let i = 0; i < 3; i++) { now += 10000; api('mc8ProfileTick')(server, now) }
assert.equal(api('mc8ReadProfiles')(storage)['uuid-Ana'].stats.muertes, 4)

// 2. La votación es de la página (servidor_web/servidor.py): el juego ya no tiene /mcdev votar.
assert.equal(root.children.votar, undefined)

// 3. Mercado: ofertas con precio y texto limpio, hasta 5 por jugador, 7 días.
assert.match(command(ana, 'mercado', 'vendo 1.500 64 bloques de §cdiamante'), /^\[Mistral DEV\] Publicaste la oferta #1 \(venta, 1500 CC\)/)
assert.match(command(ana, 'mercado', 'compro 2000 hierro'), /Espera unos segundos/)
assert.match(command(ana, 'mercado', 'compro mucho hierro'), /precio en CC/)
assert.match(command(ana, 'mercado', 'regalo 5 algo'), /^\[Mistral DEV\] Uso: \/mcdev mercado/)
assert.match(command(ana, 'mercado', 'servicio 0 x'), /Falta la descripción/)
assert.match(command(ana, 'mercado', 'servicio 10 ' + 'a'.repeat(121)), /hasta 120 letras/)
for (const [i, offer] of ['compro 2000 hierro', 'servicio 50000 construyo tu casa medieval', 'encargo 8000 granja de hierro', 'vendo 300 pan'].entries()) {
    now += 21000
    assert.match(command(ana, 'mercado', offer), new RegExp('oferta #' + (i + 2)))
}
now += 21000
assert.match(command(ana, 'mercado', 'vendo 1 otra'), /Ya tienes 5 ofertas/)
assert.match(command(ana, 'mercado', 'mias'), /#1 venta · 1500 CC · 64 bloques de diamante\n#2 compra/)
assert.match(command(beto, 'mercado', 'quitar 2'), /Solo puedes quitar tus propias ofertas/)
assert.match(command(admin, 'mercado', 'quitar 2'), /Quitaste la oferta #2/)
assert.match(command(ana, 'mercado', 'quitar 9'), /No existe la oferta #9/)
assert.match(command(beto, 'mercado', 'vendo 100 <script>alert(1)</script>'), /oferta #6/)

// 4. Contratos: CTR-11 en curso con Ana ganadora y CTR-12 en curso.
assert.match(command(admin, 'publicar', 'CTR-11'), /Publicada DEV-CTR-11-1/)
const credit = api('mc8ContractCredit')
for (let n = 0; n < 25; n++) credit(storage, now, 'uuid-Ana', 'kill', 'minecraft:skeleton', 1, {victim: 'v' + n, tick, dimension: 'minecraft:overworld'})
assert.match(command(admin, 'publicar', 'CTR-12'), /Publicada DEV-CTR-12-1/)

// 5. Libro y monedero de Ana: Exploración nivel I completo y el título en el TAB.
const exp = api('mc8Books').EXP
const receipts = {}
let at = 500
for (const challenge of exp.levels[0].challenges) receipts[challenge.id] = {at: at++, ccSim: challenge.cc, pgSim: challenge.pg, type: 'simulated'}
receipts['EXP-I-bono'] = {at: at++, ccSim: 1, pgSim: 1, type: 'simulated'}
api('mc8Save')(storage, api('mc8BookKey')('uuid-Ana'), JSON.stringify({version: 1, books: {EXP: {route: '', receipts, seen: {}}}}))
assert.match(command(ana, 'titulo', 'EXP'), /En el TAB se muestra/)

// 5b. Jugadores de antes de la página: con monedero o libro y nick en la caché del servidor, sin estadísticas todavía.
const viejo = '123e4567-e89b-12d3-a456-426614174000', sinNick = '00000000-0000-4000-8000-000000000001'
api('mc8Credit')(storage, viejo, 'prueba', 0, 2)
api('mc8Save')(storage, api('mc8BookKey')(sinNick), JSON.stringify({version: 1, books: {}}))
storage.getAllKeys = () => iter([...values.keys()])
classes['java.util.UUID'] = {fromString: s => ({id: s})}
server.getProfileCache = () => ({get: u => ({isPresent: () => u.id === viejo, get: () => ({getName: () => 'Viejo'})})})

// 6. web/comunidad.json.
assert.equal(api('mc8CommunityTick')(server, now), true)
let data = written.filter(w => w[0] === 'web/comunidad.json').at(-1)[1]
const text = JSON.stringify(data)
assert.equal(/uuid/.test(text), false, 'sin UUID en la página')
assert.equal(/"cc":\s*\d+,\s*"pg"/.test(JSON.stringify(data.jugadores)), false, 'sin saldo de CC')
assert.equal(data.desafiosTotales, 256)
const viejoRow = data.jugadores.find(j => j.nombre === 'Viejo')
assert(viejoRow && viejoRow.pg === 2 && viejoRow.stats === null && viejoRow.online === false && viejoRow.visto === undefined, JSON.stringify(viejoRow))
assert.equal(data.jugadores.length, 4, 'Ana, beto, admin y Viejo; sin nick no aparece')
assert.equal(api('mc8ProfileBackfill')(server, now + 1000), 0, 'espera 10 minutos entre revisiones')
const anaRow = data.jugadores[0]
assert.equal(anaRow.nombre, 'Ana')
assert.equal(anaRow.online, true)
assert.equal(anaRow.pg, 3, 'PG del contrato')
assert.deepEqual(anaRow.titulo, {codigo: 'EXP', ruta: '', nivel: 1})
assert.deepEqual(anaRow.libros.EXP, {ruta: '', niveles: 1, desafios: 4, maestria: false})
assert.equal(anaRow.progreso, 1.6)
assert.equal(anaRow.stats.muertes, 4)
assert.equal(anaRow.logros[0].texto, 'La cacería de esqueletos')
assert.equal(anaRow.logros[0].tipo, 'contrato')
assert.equal(anaRow.logros[1].texto, 'Exploración · Nivel I'.replace('Exploración', exp.name))
const activos = data.contratos.activos.map(c => c.ctr)
assert.deepEqual(activos.sort(), ['CTR-11', 'CTR-12'])
const c11 = data.contratos.activos.find(c => c.ctr === 'CTR-11')
assert.deepEqual(c11.ganadores, [{nombre: 'Ana', cc: 4000, pg: 3}])
assert.equal(c11.activar, false)
const c12 = data.contratos.activos.find(c => c.ctr === 'CTR-12')
assert.deepEqual(c12.avance, {hecho: 0, meta: 200})
assert.equal(c12.activar, true)
const votables = data.contratos.votables.map(c => c.ctr)
assert(!votables.includes('CTR-11') && !votables.includes('CTR-12') && !votables.includes('CTR-62') && !votables.includes('CTR-29'))
assert(votables.includes('CTR-20') && votables.length >= 20, votables.length)
assert.equal(data.contratos.votables.find(c => c.ctr === 'CTR-20').votos, undefined, 'las notas las da la página')
assert.equal(typeof c11.inicio, 'number', 'la página descarta los votos anteriores a cada publicación')
assert.equal(data.mercado.length, 5)
assert.equal(data.mercado[0].texto, '<script>alert(1)</script>', 'el texto llega tal cual: la página lo pinta como texto')
assert.equal(data.mercado.find(o => o.id === 1).texto, '64 bloques de diamante')
assert.equal(data.mercado.find(o => o.id === 1).nombre, 'Ana')

// 7. Al vencer, CTR-11 pasa al historial con su ganadora; las ofertas caducan a los 7 días.
now += 3 * 3600000
api('mc8Labs')['CTR-11'].transition(storage, now, () => api('mc8Result')(''))
api('mc8CommunityTick')(server, now)
data = written.at(-1)[1]
assert.deepEqual(data.contratos.historial.map(h => [h.ctr, h.estado, h.ganadores.map(g => g.nombre)]), [['CTR-11', 'expired', ['Ana']]])
assert(data.contratos.votables.some(c => c.ctr === 'CTR-11'), 'vuelve a recibir votos')
assert.equal(typeof data.contratos.historial[0].inicio, 'number')
now += 8 * 86400000
api('mc8CommunityTick')(server, now)
assert.equal(written.at(-1)[1].mercado.length, 0)

// 8. Una oferta adelanta la escritura; /mcdev web cuenta cómo va.
const count = written.length
assert.match(command(beto, 'mercado', 'compro 50 lana'), /Publicaste/)
const communityTick = ticks.find(f => /mc8CommunityTick/.test(String(f)))
tick = 161
communityTick({server})
assert.equal(written.length, count + 1, 'escribe a los 5 s de la oferta')
tick = 261
communityTick({server})
assert.equal(written.length, count + 1, 'sin cambios espera al minuto')
assert.match(command(admin, 'web'), /Comunidad: bien · escrituras: \d+/)
assert.equal(command(ana, 'web'), 'denegado')

// 9. Sin servidor dedicado no se guardan perfiles.
values.delete('mistral_viii_dev_perfiles')
vm.runInContext('mc8WebDedicatedCache = false', context)
fire('PlayerLoggedInEvent', beto)
assert.equal(values.has('mistral_viii_dev_perfiles'), false)
// Los otros módulos (guía, jefes) no tienen aquí sus clases simuladas: solo se exige que Comunidad no falle.
assert.deepEqual(errors.filter(e => /Comunidad/.test(String(e))), [])
console.log('OK · comunidad: estadísticas, perfiles, mercado con límites y caducidad, contratos en curso, por votar e historial, y web/comunidad.json sin UUID ni saldos.')
