// Contratos dinámicos y su pago al monedero, con el servidor simulado.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const source = fs.readFileSync(path.join(__dirname, '../kubejs/server_scripts/mistral_dev.js'), 'utf8')
let now = 1000, tick = 0
const values = new Map(), online = [], errors = []
const storage = {contains: k => values.has(k), getString: k => values.get(k) || '', putString: (k, v) => values.set(k, v)}
const said = []
const server = {getPersistentData: () => storage, tell() {}, getTickCount: () => tick, runCommandSilent: c => said.push(c),
    getPlayerList: () => ({getPlayers: () => ({size: () => online.length, get: i => online[i]})})}
function player(name, op = false) {
    const p = {name, op, inbox: [], tab: 0}
    return Object.assign(p, {getUuid: () => name, getServer: () => server, tell: m => p.inbox.push(m), refreshTabListName() { p.tab++ },
        getGameProfile: () => ({getName: () => name})})
}
const node = name => ({name, children: {}, requires(f) { this.check = f; return this },
    executes(f) { this.fn = f; return this }, then(c) { this.children[c.name] = c; return this }})
const arg = {create() {}, getResult: (ctx, key) => ctx.input[key]}
const ticks = []
let root
const context = vm.createContext({Date: {now: () => now}, console: {error: e => errors.push(e), info() {}},
    EntityEvents: {beforeHurt() {}, afterHurt() {}, death() {}}, ItemEvents: {crafted() {}, entityInteracted() {}}, NativeEvents: {onEvent() {}},
    Java: {loadClass: n => n}, BlockEvents: {placed() {}, rightClicked() {}, leftClicked() {}, broken() {}},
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
// Marcador lateral: se crea una vez, ordena por vencimiento y solo reescribe la línea que cambia.
const board = api('mc8BoardTick')
said.length = 0
board(server, now)
assert.deepEqual(said.slice(0, 4), ['scoreboard objectives remove mc8_contratos',
    'scoreboard objectives add mc8_contratos dummy {"text":"Contratos","color":"gold","bold":true}',
    'scoreboard objectives modify mc8_contratos numberformat blank', 'scoreboard objectives setdisplay sidebar mc8_contratos'])
assert.equal(said.filter(c => /^scoreboard players set mc8\.c[01] mc8_contratos 9[98]$/.test(c)).length, 2)
assert(said.some(c => /^scoreboard players display name mc8\.c[01] mc8_contratos /.test(c) && c.endsWith(' ["",{"text":"La cacería de esqueletos","color":"yellow"},{"text":"  2 h 00 min","color":"white"}]')))
said.length = 0
board(server, now)
assert.deepEqual(said, [])
board(server, now + 61 * 60000)
assert.equal(said.length, 2)
assert(said.every(c => /display name mc8\.c[01] .*"  59:00"/.test(c)))
for (let n = 0; n < 24; n++) kill('ana', 'minecraft:skeleton', 's' + n)
kill('ana', 'minecraft:skeleton', 's0')
assert.deepEqual(money('ana'), [0, 0])
kill('ana', 'minecraft:skeleton', 's24')
assert.deepEqual(money('ana'), [4000, 3])
kill('ana', 'minecraft:skeleton', 's25')
assert.match(command(ana, 'estado', 'DEV-CTR-11-1'), /4000 CC y 3 PG en el monedero/)
assert.deepEqual(money('ana'), [4000, 3])
// Aviso: solo a quien está conectado, con el nombre de la ficha, y el TAB se actualiza.
online.push(ana)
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
vm.runInContext(source, vm.createContext(Object.assign({}, context)))
lab.transition(storage, now, () => ({message: '', changed: true}))
assert.equal(JSON.stringify([...values.entries()].filter(([k]) => k.includes('monedero'))), before)
// Vencidos todos, el marcador desaparece.
said.length = 0
board(server, now + 400 * 3600000)
assert.deepEqual(said, ['scoreboard objectives remove mc8_contratos'])
assert.deepEqual(errors, [])
console.log('OK · contratos: ' + passed + ' fichas ensayadas; pago único al monedero en individual, global, carrera, parcial, obra y jefe; anuncio y marcador.')
