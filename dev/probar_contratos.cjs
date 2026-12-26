// Contratos dinámicos y su pago al monedero, con el servidor simulado.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const {classes} = require('./simular_marcador.cjs')
const source = fs.readFileSync(path.join(__dirname, '../kubejs/server_scripts/mistral_dev.js'), 'utf8')
let now = 1000, tick = 0
const values = new Map(), online = [], errors = []
const storage = {contains: k => values.has(k), getString: k => values.get(k) || '', putString: (k, v) => values.set(k, v)}
const said = []
const server = {registryAccess: () => 'registros', getPersistentData: () => storage, tell() {}, getTickCount: () => tick, runCommandSilent: c => said.push(c),
    getPlayerList: () => ({getPlayerByName: n => online.find(p => p.name === n) || null, getPlayers: () => ({size: () => online.length, get: i => online[i]})})}
function player(name, op = false) {
    const p = {name, op, inbox: [], tab: 0, packets: []}
    return Object.assign(p, {connection: {send: packet => p.packets.push(packet)}, getUuid: () => name, getServer: () => server, tell: m => p.inbox.push(m), refreshTabListName() { p.tab++ },
        getGameProfile: () => ({getName: () => name})})
}
const node = name => ({name, children: {}, requires(f) { this.check = f; return this },
    executes(f) { this.fn = f; return this }, then(c) { this.children[c.name] = c; return this }})
const arg = {create() {}, getResult: (ctx, key) => ctx.input[key]}
const ticks = []
let root
const context = vm.createContext({Date: {now: () => now}, console: {error: e => errors.push(e), info() {}},
    EntityEvents: {beforeHurt() {}, afterHurt() {}, death() {}}, ItemEvents: {crafted() {}, entityInteracted() {}}, NativeEvents: {onEvent() {}},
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
    leaf.fn({source: src, input: {[leaf.name]: value}})
    return actor.inbox.at(-1)
}
const wallet = uuid => api('mc8ReadWallet')(storage, uuid)
const money = uuid => [wallet(uuid).cc, wallet(uuid).pg]
const credit = api('mc8ContractCredit')
const kill = (uuid, type, victim) => credit(storage, now, uuid, 'kill', type, 1, {victim, tick, dimension: 'minecraft:overworld'})
// El aviso de pago es el tick que vacía la cola del monedero.
const notify = ticks.find(f => /mc8ContractNews/.test(String(f)))
assert(notify, 'falta el aviso de pago')
const admin = player('admin', true), ana = player('ana'), beto = player('beto')

// 1. El ensayo del colaborador: todas las fichas habilitadas pasan en NBT efímero y no tocan el mundo.
assert.equal(command(ana, 'contratos', 'probar'), 'denegado')
const dry = command(admin, 'contratos', 'probar')
assert.match(dry, /Fallos \(0\): ninguno/)
const passed = /aprobados \((\d+)\)/.exec(dry)[1]
assert.equal(values.size, 0, 'el ensayo escribió en el mundo')
assert.match(command(admin, 'contratos', 'todos'), /Inactivo \(4\): 02, 42, 62, 63/)
assert.match(command(admin, 'publicar', 'CTR-62'), /no habilitada/)
assert.match(command(admin, 'publicar', 'CTR-29'), /no habilitada.*Pendiente/)

// 2. Individual: CTR-11, 25 esqueletos. La misma víctima no cuenta dos veces y se paga una sola vez.
assert.match(command(admin, 'publicar', 'CTR-11'), /Publicada DEV-CTR-11-1 .*paga al monedero/)
// Anuncio: título, sonido y chat para todos; los automáticos no piden activación.
assert(said.some(c => c === 'title @a subtitle {"text":"La cacería de esqueletos","color":"yellow"}'))
assert(said.some(c => /^title @a title .*Nuevo contrato/.test(c)))
assert(said.some(c => /^execute as @a at @s run playsound /.test(c)))
assert.match(said.find(c => c.startsWith('tellraw @a ')), /Derrotar personalmente 25 esqueletos.*4.000 CC \/ 3 PG · Plazo: 2 h 00 min.*Participas automáticamente/)
// Uno con activación ofrece el botón que ejecuta /mcdev activar.
said.length = 0
assert.match(command(admin, 'publicar', 'CTR-21'), /Publicada DEV-CTR-21-1/)
assert.match(said.find(c => c.startsWith('tellraw @a ')), /"run_command","value":"\/mcdev activar DEV-CTR-21-1"/)
// Barras: una por contrato para todos, con nombre y tiempo; al cargar se quitan restos y el marcador viejo.
const bars = api('mc8BarsTick')
online.push(ana)
said.length = 0
bars(server, now)
assert.equal(said[0], 'scoreboard objectives remove mc8_contratos')
assert(said.includes('bossbar remove mc8:ctr-15') && said.includes('bossbar remove mc8:ctr-61') && !said.includes('bossbar remove mc8:mag-i-04'))
assert(said.includes('bossbar add mc8:ctr-11 ["",{"text":"La cacería de esqueletos","color":"yellow"},{"text":" · 2 h 00 min","color":"white"}]'))
for (const order of ['max 7200', 'players @a', 'color yellow', 'value 7200']) assert(said.includes('bossbar set mc8:ctr-11 ' + order), order)
assert(said.includes('bossbar add mc8:ctr-21 ["",{"text":"El aprendiz de ingeniero","color":"yellow"},{"text":" · 2 h 00 min","color":"white"}]'))
said.length = 0
bars(server, now)
assert.deepEqual(said, [])
bars(server, now + 115 * 60000)
assert(said.includes('bossbar set mc8:ctr-11 name ["",{"text":"La cacería de esqueletos","color":"yellow"},{"text":" · 5:00","color":"white"}]'))
assert(said.includes('bossbar set mc8:ctr-11 color red') && said.includes('bossbar set mc8:ctr-11 value 300'))
assert(said.includes('bossbar set mc8:ctr-11 players @a'))
// Marcador personal: solo para cada jugador, con su avance. Se crea borrando antes, y luego solo cambia lo que cambia.
const sidebar = api('mc8SidebarTick')
const lines = p => p.packets.filter(k => k.kind === 'linea').map(k => k.data[3])
sidebar(server, now)
assert.deepEqual(ana.packets.slice(0, 3).map(k => [k.kind, k.data[1]]), [['objetivo', 1], ['objetivo', 0], ['mostrar', {objective: 'mc8_avance_contratos'}]])
// Los dos vencen a la vez: quedan en el orden de los motores.
assert.deepEqual(lines(ana), ['["",{"text":"El aprendiz de ingeniero","color":"yellow"}]', '["",{"text":"  Sin activar: /mcdev activar","color":"aqua"}]',
    '["",{"text":"La cacería de esqueletos","color":"yellow"}]',
    '["",{"text":"  ","color":"white"},{"translate":"entity.minecraft.skeleton","color":"white"},{"text":" 0/25","color":"white"}]'])
for (let n = 0; n < 24; n++) kill('ana', 'minecraft:skeleton', 's' + n)
kill('ana', 'minecraft:skeleton', 's0')
assert.deepEqual(money('ana'), [0, 0])
ana.packets.length = 0
sidebar(server, now)
assert.deepEqual(ana.packets.map(k => [k.kind, k.data[0], k.data[3]]), [['linea', 'mc8.3', '["",{"text":"  ","color":"white"},{"translate":"entity.minecraft.skeleton","color":"white"},{"text":" 24/25","color":"white"}]']])
api('mc8Labs')['CTR-21'].activate(storage, now, 'DEV-CTR-21-1', 'ana')
ana.packets.length = 0
sidebar(server, now)
assert.deepEqual(lines(ana), ['["",{"text":"  ","color":"white"},{"translate":"create:cogwheel","color":"white"},{"text":" 0/64","color":"white"}]'])
kill('ana', 'minecraft:skeleton', 's24')
assert.deepEqual(money('ana'), [4000, 3])
ana.packets.length = 0
sidebar(server, now)
assert.deepEqual(lines(ana), ['["",{"text":"  ✔ Cobrado","color":"green"}]'])
kill('ana', 'minecraft:skeleton', 's25')
assert.match(command(ana, 'estado', 'DEV-CTR-11-1'), /4000 CC y 3 PG en el monedero/)
assert.deepEqual(money('ana'), [4000, 3])
// Aviso: solo a quien está conectado, con el nombre de la ficha, y el TAB se actualiza.
notify({server})
assert.match(ana.inbox.at(-1), /\[Contrato\] .*La cacería de esqueletos: \+4000 CC y 3 PG en tu monedero/)
assert.equal(ana.tab, 1)
notify({server})
assert.equal(ana.tab, 1)
// Una plantilla individual se cobra una vez por capítulo: la segunda publicación no le paga otra vez.
now += 3 * 3600000
assert.match(command(admin, 'publicar', 'CTR-11'), /Publicada DEV-CTR-11-2/)
for (let n = 0; n < 25; n++) kill('ana', 'minecraft:skeleton', 't' + n)
assert.deepEqual(money('ana'), [4000, 3])

// 3. Global: CTR-18, 300 bajas entre varios. 150 CC por baja y 1 PG cada 10; menos de 10 bajas no cobra.
assert.match(command(admin, 'publicar', 'CTR-18'), /Publicada/)
// Lo que provoca /mcdev verificar es de prueba: sus bajas no suman (fallo del 20 de diciembre de 2026).
api('mc8Tour = {uuid: "beto"}')
for (let n = 0; n < 5; n++) kill('beto', 'minecraft:zombie', 'prueba' + n)
assert.equal(api('mc8Labs')['CTR-18'].peek(storage).total || 0, 0)
api('mc8Tour = null')
const share = {beto: 60, c1: 60, c2: 60, c3: 60, c4: 55, c5: 5}
let victim = 0
for (const uuid in share) for (let n = 0; n < share[uuid]; n++) kill(uuid, 'minecraft:zombie', 'z' + victim++)
assert.equal(victim, 300)
assert.deepEqual(money('beto'), [9000, 6])
assert.deepEqual(money('c4'), [8250, 5])
assert.deepEqual(money('c5'), [0, 0])

// 4. Carrera: CTR-16, primero en 30 creepers; 15 dan el parcial al cerrar.
assert.match(command(admin, 'publicar', 'CTR-16'), /Publicada/)
for (let n = 0; n < 15; n++) kill('dani', 'minecraft:creeper', 'k' + n)
for (let n = 0; n < 30; n++) kill('eva', 'minecraft:creeper', 'e' + n)
assert.deepEqual(money('eva'), [0, 0])
tick++
api('mc8ContractVisits')(server)
assert.deepEqual(money('eva'), [8000, 6])
assert.deepEqual(money('dani'), [2000, 2])

// 5. Obra: CTR-52. Cada hito paga su parte al repartirse; el último suma los PG. 65.000 CC en cuatro hitos.
const work = command(admin, 'publicar', 'CTR-52').match(/Publicada (\S+)/)[1]
api('mc8Labs')['CTR-52'].activate(storage, now, work, 'obrero')
const act = (uuid, op, data) => api('mc8WorkAction')(storage, now, uuid, op, work, data)
assert.match(act('obrero', 'postular', {nota: 'plan'}), /Solicitud registrada/)
assert.match(act('inspector', 'adjudicar', {solicitud: 'obrero', nota: 'ok', puntos: [30, 25, 20, 15, 10]}), /Adjudicación/)
const paidCC = []
for (let stage = 1; stage <= 4; stage++) {
    assert.match(act('inspector', 'inspeccionar', {hito: stage, obligatorios: true, nota: 'ok', puntos: [40, 20, 15, 15, 10]}),
        /liquidado en el monedero/)
    paidCC.push(wallet('obrero').cc)
}
assert.deepEqual(paidCC, [13000, 35750, 55250, 65000])
assert.equal(wallet('obrero').pg, 16)

// 6. Wither (CTR-15) y MAG-I-04: el Wither paga; el ensayo de Magia no, porque ya lo paga el libro.
assert.match(api('mc8Motor').publish(storage, now, 'CTR-15', 'admin'), /paga al monedero/)
assert.match(api('mc8Labs')['MAG-I-04'].publish(storage, now, 'MAG-I-04', 'admin'), /simulado/)
const magic = api('mc8Labs')['MAG-I-04'].peek(storage).id
api('mc8Labs')['MAG-I-04'].activate(storage, now, magic, 'mago')
for (let n = 0; n < 20; n++) api('mc8Cast')(storage, now, 'mago', 'iron', 'hechizo' + (n % 3), '', '')
assert(api('mc8Labs')['MAG-I-04'].read(storage).publications[magic].receipts.mago)
assert.deepEqual(money('mago'), [0, 0])

// 7. Una publicación anterior al monedero conserva sus recibos simulados.
const lab = api('mc8Labs')['CTR-11']
const old = lab.read(storage)
old.publications['DEV-CTR-11-1'].wallet = false
old.publications['DEV-CTR-11-1'].receipts.viejo = {at: 1, ccSim: 4000, pgSim: 3, type: 'simulated'}
values.set('mistral_viii_dev_CTR-11', JSON.stringify(old))
lab.transition(storage, now, () => ({message: '', changed: true}))
assert.deepEqual(money('viejo'), [0, 0])

// 8. Recarga: los pagos sobreviven y nada se paga otra vez.
const before = JSON.stringify([...values.entries()].filter(([k]) => k.includes('monedero')))
const reloaded = vm.createContext(Object.assign({}, context))
vm.runInContext(source, reloaded)
lab.transition(storage, now, () => ({message: '', changed: true}))
assert.equal(JSON.stringify([...values.entries()].filter(([k]) => k.includes('monedero'))), before)
// Cancelar: cualquier contrato, solo OP; lo pendiente ya no avanza ni se paga.
assert.match(command(admin, 'publicar', 'CTR-33'), /Publicada DEV-CTR-33-1/)
credit(storage, now, 'beto', 'craft', 'minecraft:lantern', 16, {tick})
assert.equal(command(ana, 'cancelar', 'DEV-CTR-33-1'), 'denegado')
assert.match(command(admin, 'cancelar', 'DEV-CTR-99-1'), /Publicación inactiva/)
assert.match(command(admin, 'cancelar', 'DEV-CTR-33-1'), /Contrato cancelado: DEV-CTR-33-1 · Suministros del arquitecto/)
assert.equal(api('mc8Labs')['CTR-33'].peek(storage), null)
assert.equal(api('mc8Labs')['CTR-33'].read(storage).publications['DEV-CTR-33-1'].status, 'cancelled')
credit(storage, now, 'beto', 'craft', 'minecraft:flower_pot', 16, {tick})
assert.match(command(admin, 'cancelar', 'DEV-CTR-33-1'), /Publicación inactiva/)

// 9. Ajuste de administrador: solo OP, jugador conectado, sin saldo negativo y anotado.
assert.equal(command(ana, 'dar', 'ana 1000'), 'denegado')
assert.match(command(admin, 'dar', 'nadie 5'), /No está conectado/)
for (const bad of ['ana', 'ana x', 'ana 1.5', 'ana 0', 'ana 1 2 3']) assert.match(command(admin, 'dar', bad), /Uso/)
const [cc0, pg0] = money('ana')
assert.match(command(admin, 'dar', 'ana 50000 10'), /ana: \+50000 CC y \+10 PG\. Saldo/)
assert.deepEqual(money('ana'), [cc0 + 50000, pg0 + 10])
assert.match(ana.inbox.at(-1), /Un administrador ajustó tu saldo: \+50000 CC y \+10 PG/)
assert.match(command(admin, 'dar', 'ana -999999999'), /no tiene tanto/)
assert.match(command(admin, 'dar', 'ana -50000 -10'), /-50000 CC y -10 PG/)
assert.deepEqual(money('ana'), [cc0, pg0])
assert.equal(JSON.stringify(wallet('ana').log.filter(e => e.kind === 'admin').map(e => [e.by, e.cc, e.pg])), '[["admin",50000,10],["admin",-50000,-10]]')
// Vencidos todos, se quitan las barras y el marcador de cada jugador.
said.length = 0
bars(server, now + 400 * 3600000)
assert(said.length && said.every(c => /^bossbar remove mc8:ctr-\d\d$/.test(c)))
ana.packets.length = 0
sidebar(server, now + 400 * 3600000)
assert.deepEqual(ana.packets.map(k => [k.kind, k.data[1]]), [['objetivo', 1]])
ana.packets.length = 0
sidebar(server, now + 400 * 3600000 + 1000)
assert.deepEqual(ana.packets, [])

// Guía de bienvenida: se entrega una vez por jugador y mundo; /mcdev guia da otra copia.
storage.getBoolean = k => values.get(k) === true
storage.putBoolean = (k, v) => values.set(k, v)
said.length = 0
assert.equal(api('mc8WelcomeGuide')(server, ana), true)
assert.equal(api('mc8WelcomeGuide')(server, ana), false)
assert.equal(said.length, 1)
assert.match(ana.inbox.at(-1), /Te dimos la guía/)
const give = said[0]
assert.match(give, /^give ana minecraft:written_book\[minecraft:written_book_content=\{title:'Guía de MistralCraft',author:'MistralCraft',pages:\['/)
// Lee las cadenas SNBT entre comillas simples y comprueba que cada página sea JSON y quepa: 14 líneas de 114 px.
const snbt = []
for (let i = give.indexOf('pages:['); i < give.length; i++) {
    if (give[i] !== "'") continue
    let text = ''
    for (i++; give[i] !== "'"; i++) text += give[i] === '\\' ? give[++i] : give[i]
    snbt.push(text)
}
assert.equal(snbt.length, api('mc8GuidePages').length)
// Líneas que ocupa una página de libro: 114 px de ancho, con los anchos de la fuente de Minecraft.
function bookLines(page) {
    let lines = 0
    const runs = page.slice(1).flatMap(part => part.text.split('\n').map((t, n) => ({t, n, bold: !!part.bold})))
    let width = 0
    for (const run of runs) {
        if (run.n > 0) { lines++; width = 0 }
        for (const word of run.t.split(/(?<= )/)) {
            // Anchos de la fuente de Minecraft con su píxel de separación; la negrita suma uno.
            const px = c => /[i!.,:;'|]/.test(c) ? 2 : /[l`]/.test(c) ? 3 : /[t\[\] I]/.test(c) ? 4 : /[fk<>"(){}*]/.test(c) ? 5 : 6
            const w = [...word].reduce((sum, c) => sum + px(c) + (run.bold ? 1 : 0), 0)
            if (width + w > 114 && width > 0) { lines++; width = 0 }
            width += w
        }
    }
    return lines + 1
}
for (const page of snbt.map(s => JSON.parse(s))) {
    assert.equal(page[0], '')
    assert(bookLines(page) <= 14, 'página demasiado larga: ' + JSON.stringify(page).slice(0, 60))
}
// Cada código del TAB está explicado en la guía, y son los de los 16 libros.
const codes = snbt.map(s => JSON.parse(s)).filter(page => page[1].text.startsWith('Códigos')).flatMap(page => page.filter(part => part.bold && /^[A-Z]{3} $/.test(part.text)).map(part => part.text.trim()))
assert.deepEqual(codes.slice().sort(), Object.keys(api('mc8Books')).sort())
assert.equal(snbt.length, 13)
const otra = player('otra')
root.children.guia.fn({source: {getPlayerOrException: () => otra}})
assert.equal(said.length, 2)
assert.match(said[1], /^give otra minecraft:written_book/)
assert.match(otra.inbox.at(-1), /otra copia de la guía/)

// Mapa web: sin BlueMap no se pregunta nada; con BlueMap, quien no eligió queda oculto y pendiente y al moverse el
// servidor le abre un libro con la pregunta.
said.length = 0
Object.assign(classes, {'net.minecraft.server.network.Filterable': {passThrough: x => ({x})},
    'java.util.ArrayList': function () { this.items = []; this.add = x => this.items.push(x) },
    'net.minecraft.world.item.ItemStack': function (item) { this.item = item; this.set = (k, v) => { this.content = v } },
    'net.minecraft.world.item.Items': {WRITTEN_BOOK: 'written_book'}, 'net.minecraft.core.component.DataComponents': {WRITTEN_BOOK_CONTENT: 'contenido'},
    'net.minecraft.world.item.component.WrittenBookContent': function (title, author, gen, pages, resolved) { Object.assign(this, {title, author, pages, resolved}) },
    'net.minecraft.network.protocol.game.ClientboundContainerSetSlotPacket': function (id, state, slot, item) { Object.assign(this, {kind: 'casilla', id, slot, item}) },
    'net.minecraft.network.protocol.game.ClientboundOpenBookPacket': function (hand) { Object.assign(this, {kind: 'libro', hand}) },
    'net.minecraft.world.InteractionHand': {MAIN_HAND: 'mano'}})
const walker = (name, dim) => Object.assign(player(name), {x: 0, z: 0, dim, getX() { return this.x }, getZ() { return this.z },
    getLevel() { return {getDimension: () => this.dim} }, getInventory: () => ({selected: 3, getItem: () => 'espada'})})
const watch = t => api('mc8MapWatch')(server, t)
const zoe = walker('zoe', 'minecraft:overworld')
online.length = 0
online.push(zoe)
assert.equal(api('mc8MapLogin')(server, zoe), false, 'sin BlueMap no queda pendiente')
zoe.x = 10
assert.equal(watch(now + 5000), 0, 'sin BlueMap no se abre la pregunta')
assert.match(command(zoe, 'mapa', 'no'), /Ya no apareces.*no está activo/)
const hidden = new Map()
classes['de.bluecolored.bluemap.api.BlueMapAPI'] = {getInstance: () => ({isPresent: () => true,
    get: () => ({getWebApp: () => ({setPlayerVisibility: (id, v) => hidden.set(id, v)})})})}
classes['java.util.UUID'] = {fromString: s => 'uuid:' + s}
// Tras la recarga de la sección 8, los comandos corren en la copia recargada: se limpia la búsqueda en las dos.
for (const ctx of [context, reloaded]) vm.runInContext('mc8BlueMapClass = undefined', ctx)
const carla = walker('carla', 'minecraft:overworld')
online.length = 0
online.push(carla)
assert.equal(api('mc8MapLogin')(server, carla), true, 'queda pendiente')
assert.equal(hidden.get('uuid:carla'), false, 'oculta hasta elegir')
assert.equal(said.length + carla.packets.length, 0, 'nada en el chat al entrar')
carla.x = 1
assert.equal(watch(now + 5000), 0, 'quieto: espera (la pantalla de MCA sigue abierta)')
carla.x = 2.5
assert.equal(watch(now + 1000), 0, 'recién entrado: espera')
assert.equal(watch(now + 5000), 1)
assert.deepEqual(carla.packets.map(p => [p.kind, p.slot, p.hand, typeof p.item === 'string' ? p.item : p.item && p.item.item]),
    [['casilla', 3, undefined, 'written_book'], ['libro', undefined, 'mano', undefined], ['casilla', 3, undefined, 'espada']])
const question = JSON.parse(carla.packets[0].item.content.pages.items[0].x)
assert.equal(carla.packets[0].item.content.resolved, true)
assert.match(JSON.stringify(question), /"run_command","value":"\/mcdev mapa si".*"run_command","value":"\/mcdev mapa no"/)
assert(bookLines(question) <= 14, 'la pregunta no cabe en la página')
assert.equal(watch(now + 9000), 0, 'se pregunta una sola vez')
assert.equal(said.length, 0)
assert.match(command(carla, 'mapa', 'tal vez'), /Usa \/mcdev mapa si/)
assert.match(command(carla, 'mapa', 'no'), /^\[Mistral DEV\] Ya no apareces en el mapa web\.$/)
// Cambiar de dimensión también cuenta como moverse (el destino de MCA puede llevar a otra).
const eli = walker('eli', 'minecraft:overworld')
online.push(eli)
api('mc8MapLogin')(server, eli)
eli.dim = 'minecraft:the_nether'
assert.equal(watch(now + 5000), 1)
// Si abrir el libro falla, pregunta por el chat.
const fede = walker('fede', 'minecraft:overworld')
fede.connection = {send() { throw new Error('sin conexión') }}
online.push(fede)
api('mc8MapLogin')(server, fede)
fede.x = 10
assert.equal(watch(now + 5000), 1)
assert.match(said.find(c => c.startsWith('tellraw fede ')), /"\/mcdev mapa si".*"\/mcdev mapa no"/)
assert.equal(errors.length, 1)
errors.length = 0
// Quien ya eligió por comando no recibe el libro y conserva su elección al volver a entrar.
const dora = walker('dora', 'minecraft:the_nether')
assert.equal(api('mc8MapLogin')(server, dora), true)
assert.match(command(dora, 'mapa', 'Sí'), /^\[Mistral DEV\] Apareces en el mapa web en vivo\.$/)
assert.equal(hidden.get('uuid:dora'), true)
online.length = 0
online.push(dora)
dora.x = 50
assert.equal(watch(now + 5000), 0, 'ya eligió por comando: no se abre el libro')
assert.equal(api('mc8MapLogin')(server, dora), false)
assert.equal(hidden.get('uuid:dora'), true)
assert.equal(api('mc8MapLogin')(server, carla), false)
assert.equal(hidden.get('uuid:carla'), false)

// La página se prueba primero sin BlueMap: sin el mod no hay campo mapa.
delete classes['de.bluecolored.bluemap.api.BlueMapAPI']
for (const ctx of [context, reloaded]) vm.runInContext('mc8BlueMapClass = undefined', ctx)

// Página de rendimiento: web/estado.json con las cifras de spark, la RAM de OSHI, chunks y entidades por dimensión,
// los conectados con su skin y un historial de un punto cada 30 s.
const written = []
classes['dev.latvian.mods.kubejs.util.JsonIO'] = {parseRaw: t => JSON.parse(t), write: (file, json) => written.push([file, json])}
const iter = list => ({iterator: () => { let i = 0; return {hasNext: () => i < list.length, next: () => list[i++]} }})
// Como en KubeJS real: «players» es el campo List del mundo, no una función (25 de diciembre de 2026).
const level = (id, chunks, entities, players) => ({getChunkSource: () => ({getLoadedChunksCount: () => chunks}),
    getAllEntities: () => iter(new Array(entities).fill(0)), players: {size: () => players}, getDimension: () => id})
const levels = [level('minecraft:the_nether', 40, 3, 0), level('minecraft:overworld', 900, 120, 2), level('aether:the_aether', 0, 0, 0)]
Object.assign(server, {getAverageTickTimeNanos: () => 62500000, tickRateManager: () => ({tickrate: () => 20}), getPlayerCount: () => 2,
    getMaxPlayers: () => 15, getAllLevels: () => iter(levels)})
let proc = 0
classes['oshi.SystemInfo'] = function () {
    this.getOperatingSystem = () => ({getCurrentProcess: () => ({n: ++proc, getProcessCpuLoadBetweenTicks: prev => prev.n === proc - 1 ? 3.2 : -1,
        getResidentSetSize: () => 6442450944, getUpTime: () => 7200000})})
    this.getHardware = () => ({getProcessor: () => ({getLogicalProcessorCount: () => 8}), getMemory: () => ({getTotal: () => 34359738368})})
}
const windows = {TicksPerSecond: ['SECONDS_5', 'SECONDS_10', 'MINUTES_1', 'MINUTES_5', 'MINUTES_15'], MillisPerTick: ['SECONDS_10', 'MINUTES_1', 'MINUTES_5'],
    CpuUsage: ['SECONDS_10', 'MINUTES_1', 'MINUTES_15']}
for (const [name, list] of Object.entries(windows)) classes['me.lucko.spark.api.statistic.StatisticWindow$' + name] = Object.fromEntries(list.map(w => [w, name + ':' + w]))
const tpsBy = {'TicksPerSecond:SECONDS_10': 19.87, 'TicksPerSecond:MINUTES_1': 19.5, 'TicksPerSecond:MINUTES_5': 18.04, 'TicksPerSecond:MINUTES_15': 17.52}
const avg = (mean, median, p95, max) => ({mean: () => mean, median: () => median, percentile95th: () => p95, max: () => max})
let sparkReady = true
const spark = {tps: () => ({poll: w => tpsBy[w]}),
    mspt: () => ({poll: w => w === 'MillisPerTick:SECONDS_10' ? avg(31.26, 30, 44, 60) : avg(33.33, 29.94, 51.27, 431.5)}),
    cpuProcess: () => ({poll: w => w === 'CpuUsage:SECONDS_10' ? 0.4134 : 0.731}), cpuSystem: () => ({poll: () => 0.4567}),
    gc: () => ({values: () => iter([{name: () => 'G1 Young Generation', totalCollections: () => 58, avgTime: () => 96.63, avgFrequency: () => 6400}])})}
classes['me.lucko.spark.api.SparkProvider'] = {get: () => { if (!sparkReady) throw new Error('spark no arrancó'); return spark }}
const cara = (name, dim = 'minecraft:overworld') => Object.assign(player(name), {getGameProfile: () => ({getName: () => name, getProperties: () => ({get: () => iter([])})}),
    getLevel: () => ({getDimension: () => dim, isClientSide: () => false})})
online.length = 0
online.push(cara('Raulenho'), cara('chico_cl'))
const estado = () => written.filter(w => w[0] === 'web/estado.json').at(-1)[1]
assert.equal(api('mc8WebTick')(server, 5000), true)
assert.deepEqual(estado(), {at: 5000, jugadores: 2, max: 15,
    tps: {s10: 19.9, m1: 19.5, m5: 18, m15: 17.5}, mspt: {media: 31.3, mediana: 29.9, p95: 51.3, max: 431.5},
    cpu: {proceso: 41.3, sistema: 45.7, proceso15: 73.1}, gc: [{nombre: 'G1 Young Generation', veces: 58, msMedio: 96.6, cadaS: 6}],
    fuente: 'spark', ram: {usada: 6442450944, total: 34359738368}, nucleos: 8, encendido: 7200000,
    dimensiones: [{id: 'minecraft:overworld', chunks: 900, entidades: 120, jugadores: 2}, {id: 'minecraft:the_nether', chunks: 40, entidades: 3, jugadores: 0}],
    conectados: [{name: 'chico_cl'}, {name: 'Raulenho'}],
    historia: [{t: 5000, tps: 19.9, mspt: 31.3, cpu: 41.3, jugadores: 2}]})
// Un punto de historial cada 30 s; las dimensiones se cuentan con el mismo ritmo.
levels[1] = level('minecraft:overworld', 950, 130, 2)
api('mc8WebTick')(server, 20000)
assert.equal(estado().historia.length, 1)
assert.equal(estado().dimensiones[0].chunks, 900)
api('mc8WebTick')(server, 35000)
assert.equal(estado().historia.length, 2)
assert.equal(estado().dimensiones[0].chunks, 950)
for (let t = 65000; t <= 65000 + 130 * 30000; t += 30000) api('mc8WebTick')(server, t)
assert.equal(estado().historia.length, 120, 'el historial guarda la última hora')
// Jugadores por dimensión desde la lista de conectados; si una dimensión no se puede leer, null y un aviso, sin inventar 0.
online.push(cara('nether_1', 'minecraft:the_nether'))
api('mc8WebTick')(server, 65000 + 131 * 30000)
assert.deepEqual(estado().dimensiones.map(d => [d.id, d.jugadores]), [['minecraft:overworld', 2], ['minecraft:the_nether', 1]])
online[2].getLevel = () => { throw new Error('sin nivel') }
api('mc8WebTick')(server, 65000 + 132 * 30000)
api('mc8WebTick')(server, 65000 + 133 * 30000)
assert.deepEqual(estado().dimensiones.map(d => [d.id, d.chunks, d.jugadores]), [['minecraft:overworld', 950, null], ['minecraft:the_nether', 40, null]])
assert.equal(errors.length, 1)
assert.match(String(errors[0]), /No se pudo leer la dimensión de los conectados/)
errors.length = 0
online.pop()
// Si spark todavía no arrancó, se usan las cifras de Minecraft y se vuelve a intentar.
sparkReady = false
api('mc8WebTick')(server, 9000000)
assert.deepEqual([estado().fuente, estado().tps, estado().mspt, estado().cpu.proceso], ['minecraft', {s10: 16}, {media: 62.5}, 40])
sparkReady = true
api('mc8WebTick')(server, 9005000)
assert.equal(estado().fuente, 'spark')
// Si spark falla al leer, se avisa una vez y se usan las de Minecraft.
const goodTps = spark.tps
spark.tps = () => { throw new Error('ventana desconocida') }
api('mc8WebTick')(server, 9010000)
api('mc8WebTick')(server, 9015000)
assert.equal(estado().fuente, 'minecraft')
assert.equal(errors.length, 1)
assert.match(String(errors[0]), /cifras de spark/)
errors.length = 0
spark.tps = goodTps
// Si no se puede escribir el archivo, se avisa una sola vez.
const goodWrite = classes['dev.latvian.mods.kubejs.util.JsonIO'].write
classes['dev.latvian.mods.kubejs.util.JsonIO'].write = () => { throw new Error('disco lleno') }
assert.equal(api('mc8WebTick')(server, 9020000), false)
assert.equal(api('mc8WebTick')(server, 9025000), false)
assert.equal(errors.length, 1)
assert.match(String(errors[0]), /No se pudo escribir web\/estado\.json/)
errors.length = 0
classes['dev.latvian.mods.kubejs.util.JsonIO'].write = goodWrite
// Si OSHI falla, se deja de intentar: queda todo lo de spark, sin RAM.
vm.runInContext('mc8Sys = null', context)
classes['oshi.SystemInfo'] = function () { throw new Error('sin OSHI') }
api('mc8WebTick')(server, 9030000)
assert.equal('ram' in estado(), false)
assert.equal(estado().cpu.proceso, 41.3)
assert.equal(errors.length, 1)
assert.match(String(errors[0]), /No se pudo leer CPU y RAM/)
errors.length = 0
// Skins de SkinRestorer: el perfil trae «textures» en base64; se publica solo el código de textures.minecraft.net.
const hash = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f9'
const textures = url => Buffer.from(JSON.stringify({timestamp: 1, profileName: 'x', textures: {SKIN: {url, metadata: {model: 'slim'}}}})).toString('base64')
const profile = (name, props) => () => ({getName: () => name, getProperties: () => ({get: k => iter(k === 'textures' ? props : [])})})
online[0].getGameProfile = profile('Raulenho', [{value: () => textures('http://textures.minecraft.net/texture/' + hash)}])
online[1].getGameProfile = profile('chico_cl', [{getValue: () => textures('https://ejemplo.com/texture/' + hash)}])
api('mc8WebTick')(server, 9035000)
assert.deepEqual(estado().conectados, [{name: 'chico_cl'}, {name: 'Raulenho', skin: hash}], 'skin de Mojang (authlib 6); otra dirección no')
online[1].getGameProfile = profile('chico_cl', [{getValue: () => '%%%no-es-base64'}])
api('mc8WebTick')(server, 9040000)
assert.equal('skin' in estado().conectados[0], false, 'skin dañada: la página pone la inicial')
// Protocolo del mapa (24 de diciembre de 2026): pausa el render tras 15 s lentos, lo reanuda tras 5 min estable y al
// menos 10 min de pausa, lo retiene a la tercera pausa en 2 horas; /mcdev render lo maneja a mano.
const render = {running: true, isRunning() { return this.running }, start() { this.running = true }, stop() { this.running = false },
    renderQueueSize: () => 12, renderThreadCount: () => 2}
classes['de.bluecolored.bluemap.api.BlueMapAPI'] = {getInstance: () => ({isPresent: () => true,
    get: () => ({getWebApp: () => ({setPlayerVisibility() {}}), getRenderManager: () => render})})}
for (const ctx of [context, reloaded]) vm.runInContext('mc8BlueMapClass = undefined', ctx)
const jefa = Object.assign(player('jefa', true), {hasPermissions: n => n <= 2})
const pepe = Object.assign(player('pepe'), {hasPermissions: () => false})
online.length = 0
online.push(jefa, pepe)
// JSON: el objeto viene de otro contexto de vm y deepStrictEqual compara prototipos.
const guard = (t, mspt, tps) => JSON.parse(JSON.stringify(api('mc8MapGuard')(server, {mspt: {media: mspt}, tps: {s10: tps}}, t)))
let t0 = 10000000
assert.deepEqual(guard(t0, 30, 20), {renderizando: true, cola: 12, hilos: 2, modo: 'auto', motivo: '', desde: 0})
guard(t0 += 5000, 60, 15)
guard(t0 += 5000, 60, 15)
assert.equal(render.running, true, 'dos lecturas lentas no bastan')
guard(t0 += 5000, 20, 20)
guard(t0 += 5000, 60, 15)
guard(t0 += 5000, 60, 15)
assert.equal(render.running, true, 'una lectura buena corta la racha')
assert.deepEqual(guard(t0 += 5000, 61.2, 14.5), {renderizando: false, cola: 12, hilos: 2, modo: 'pausa', motivo: 'MSPT 61.2 ms · TPS 14.5', desde: t0})
assert.match(jefa.inbox.at(-1), /^§6\[Mistral\] §fMapa en pausa: el servidor va lento \(MSPT 61\.2 ms · TPS 14\.5\)\. Se reanuda solo/)
assert.equal(pepe.inbox.length, 0, 'solo se avisa a los administradores')
for (let i = 0; i < 60; i++) guard(t0 += 5000, 25, 20)
assert.equal(render.running, false, '5 min estable pero solo 5 min de pausa')
for (let i = 0; i < 60; i++) guard(t0 += 5000, 25, 20)
assert.equal(render.running, true, 'a los 10 min de pausa y estable, se reanuda')
assert.match(jefa.inbox.at(-1), /Mapa reanudado/)
const trip = () => { for (let i = 0; i < 3; i++) guard(t0 += 5000, 80, 10) }
trip()
for (let i = 0; i < 120; i++) guard(t0 += 5000, 25, 20)
assert.equal(render.running, true, 'segunda pausa, también se reanuda')
trip()
assert.equal(guard(t0 += 5000, 25, 20).modo, 'retenido')
assert.ok(jefa.inbox.some(m => /Es la 3ª vez en 2 horas: queda en pausa hasta \/mcdev render reanudar\./.test(m)))
for (let i = 0; i < 300; i++) guard(t0 += 5000, 25, 20)
assert.equal(render.running, false, 'retenido: no se reanuda solo')
render.running = true
assert.equal(guard(t0 += 5000, 25, 20).modo, 'auto', '/bluemap start a mano se respeta')
assert.equal(command(pepe, 'render', 'pausar'), 'denegado')
assert.match(command(jefa, 'render', 'pausar'), /^\[Mistral DEV\] Render del mapa en pausa, también tras reiniciar/)
assert.equal(render.running, false)
assert.equal(values.get('mistral_viii_dev_mapa_render'), 'pausado')
render.running = true
assert.deepEqual(guard(t0 += 5000, 25, 20), {renderizando: false, cola: 12, hilos: 2, modo: 'manual', motivo: '', desde: 0}, 'tras reiniciar, la pausa manual sigue')
assert.equal(render.running, false)
for (let i = 0; i < 300; i++) guard(t0 += 5000, 25, 20)
assert.equal(render.running, false, 'la pausa manual no se levanta sola')
assert.equal(command(jefa, 'render', 'estado'), '[Mistral DEV] Render detenido · en pausa por un administrador · 12 tareas en cola · 2 hilos')
assert.match(command(jefa, 'render', 'reanudar'), /^\[Mistral DEV\] Render del mapa reanudado/)
assert.equal(render.running, true)
assert.equal(guard(t0 += 5000, 25, 20).modo, 'auto')
assert.match(command(jefa, 'render', 'otra'), /Usa \/mcdev render pausar/)
online.length = 0
online.push(cara('Raulenho'))
api('mc8WebTick')(server, t0 += 5000)
assert.deepEqual(estado().mapa, {renderizando: true, cola: 12, hilos: 2, modo: 'auto', motivo: '', desde: 0}, 'la página recibe el estado del mapa')
delete classes['de.bluecolored.bluemap.api.BlueMapAPI']
for (const ctx of [context, reloaded]) vm.runInContext('mc8BlueMapClass = undefined', ctx)
assert.equal(command(jefa, 'render', 'estado'), '[Mistral DEV] BlueMap no está instalado o todavía no arranca.')
api('mc8WebTick')(server, t0 += 5000)
assert.equal('mapa' in estado(), false)

// Mapa web de uNmINeD (25 de diciembre de 2026): terreno estático; estado.json suma la posición de los conectados que
// eligieron aparecer, solo con el mapa encendido por un administrador. Sin UUID, sin desconectados, sin espectadores.
assert.equal('mapaWeb' in estado(), false, 'apagado: ninguna posición')
const ines = walker('ines', 'minecraft:overworld'), ivo = walker('ivo', 'minecraft:the_nether'), uma = walker('uma', 'minecraft:overworld')
const espia = Object.assign(walker('espia', 'minecraft:overworld'), {isSpectator: () => true})
assert.equal(api('mc8MapLogin')(server, uma), false, 'apagado y sin BlueMap: no se pregunta')
assert.equal(command(ines, 'mapaweb', 'encender'), 'denegado')
online.length = 0
online.push(ines, ivo, uma, espia)
assert.match(command(jefa, 'mapaweb', 'encender'), /^\[Mistral DEV\] Mapa web encendido/)
assert.equal(values.get('mistral_viii_dev_mapa_web'), 'si')
assert.deepEqual(Object.keys(vm.runInContext('mc8MapPending', reloaded)).filter(k => /ines|ivo|uma|espia/.test(k)).sort(),
    ['espia', 'ines', 'ivo', 'uma'], 'a los conectados sin elegir se les pregunta al moverse')
for (const p of [ines, ivo, espia]) command(p, 'mapa', 'si')
assert.match(command(uma, 'mapa', 'no'), /^\[Mistral DEV\] Ya no apareces en el mapa web\.$/, 'encendido: sin «no está activo»')
Object.assign(ines, {x: 120.6, z: -45.2})
Object.assign(ivo, {x: 8, z: 9})
ines.getGameProfile = profile('ines', [{value: () => textures('http://textures.minecraft.net/texture/' + hash)}])
api('mc8WebTick')(server, t0 += 5000)
assert.deepEqual(estado().mapaWeb, {dimension: 'minecraft:overworld', ocultos: 2, jugadores: [
    {nombre: 'ines', x: 121, z: -45, dim: 'minecraft:overworld', skin: hash}, {nombre: 'ivo', x: 8, z: 9, dim: 'minecraft:the_nether'}]})
assert.equal(/uuid/.test(JSON.stringify(estado().mapaWeb)), false, 'sin UUID')
assert.equal(command(jefa, 'mapaweb', 'estado'), '[Mistral DEV] Mapa web encendido · 2 visibles (1 en el mundo principal) · 2 ocultos')
// Al desconectarse sale en la siguiente escritura; nada guarda su última posición.
online.splice(online.indexOf(ines), 1)
api('mc8WebTick')(server, t0 += 5000)
assert.deepEqual(estado().mapaWeb.jugadores.map(j => j.nombre), ['ivo'])
assert.equal([...values.keys()].some(k => /posici|ultima/.test(k)), false)
// Al entrar con el mapa encendido, quien nunca eligió queda pendiente de la pregunta.
const nuevo = walker('nuevo', 'minecraft:overworld')
online.push(nuevo)
assert.equal(api('mc8MapLogin')(server, nuevo), true)
nuevo.x = 5
assert.equal(watch(t0 + 5000), 1, 'se abre el libro al moverse')
assert.match(command(jefa, 'mapaweb', 'apagar'), /Mapa web apagado/)
api('mc8WebTick')(server, t0 += 5000)
assert.equal('mapaWeb' in estado(), false)
assert.equal(command(jefa, 'mapaweb', 'estado'), '[Mistral DEV] Mapa web apagado. Enciéndelo con /mcdev mapaweb encender.')
assert.match(command(jefa, 'mapaweb', 'otra'), /Usa \/mcdev mapaweb encender/)

// Servidor dedicado: en KubeJS real isDedicatedServer no llega como función (22 de diciembre de 2026).
const dedicated = server => { vm.runInContext('mc8WebDedicatedCache = undefined', context); return api('mc8WebDedicated')(server) }
assert.equal(dedicated({}), false, 'mock sin nada: no escribe la página')
assert.equal(dedicated({isDedicatedServer: () => true}), true)
assert.equal(dedicated({dedicatedServer: true}), true, 'propiedad de KubeJS, sin método')
assert.equal(dedicated({dedicatedServer: false}), false)
class Dedicado {}
classes['net.minecraft.server.dedicated.DedicatedServer'] = Dedicado
assert.equal(dedicated(new Dedicado()), true, 'por la clase del servidor')
delete classes['net.minecraft.server.dedicated.DedicatedServer']
vm.runInContext('mc8WebDedicatedCache = true', context)
const check = api('mc8WebCheck')(server)
assert.match(check, /^Servidor dedicado: sí · escrituras desde el arranque: \d+\nEscritura: bien\n/, check)
assert.equal(/java\.nio/.test(check), false, 'sin clases que el filtro de KubeJS rechaza')
vm.runInContext('mc8WebDedicatedCache = undefined', context)
assert.equal(vm.runInContext('mc8Base64', context)(Buffer.from('héllo, mapa').toString('base64')), Buffer.from('héllo, mapa').toString('latin1'))
assert.deepEqual(errors, [])
console.log('OK · contratos: ' + passed + ' fichas ensayadas; pago único al monedero en individual, global, carrera, parcial, obra y jefe; anuncio, barras, marcador personal, ajuste de administrador, guía de bienvenida, mapa con protocolo de rendimiento, mapa web con posiciones de quienes eligen aparecer y página de rendimiento.')
