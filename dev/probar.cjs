// Simulación del archivo instalable con eventos y almacenamiento de servidor en memoria.
const {readFileSync} = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const source = readFileSync(path.join(__dirname, '..', 'kubejs/server_scripts/mistral_dev.js'), 'utf8')
// Cada clave por separado: el motor y los monederos de los jugadores.
const values = new Map(), motorKey = 'mistral_viii_dev_v1'
const raw = () => values.get(motorKey) || ''
const wallet = uuid => JSON.parse(values.get('mistral_viii_dev_monedero_' + uuid) || '{"cc":0,"pg":0}')
let time = 100
const store = {contains: k => values.has(k), getString: k => values.get(k) || '', putString: (k, value) => values.set(k, value)}
const actors = new Map()
const level = {}
const server = {
    getPersistentData: () => store, getTickCount: () => time, tell() {}, runCommandSilent() {},
    getPlayerList: () => ({getPlayers: () => ({
        size: () => actors.size, get: i => [...actors.values()][i]
    })})
}
function player(uuid, distance, otherLevel = level) {
    const actor = {getUuid: () => uuid, isFake: () => false, getLevel: () => otherLevel,
        distanceToSqr: () => distance ** 2, getServer: () => server, tell() {}}
    actors.set(uuid, actor)
    return actor
}
function load() {
    const handlers = {}
    const entityEvents = {}
    for (const name of ['beforeHurt', 'afterHurt', 'death']) {
        entityEvents[name] = (type, callback) => {
            if (type === 'minecraft:wither') handlers[name] = callback
        }
    }
    const context = vm.createContext({BlockEvents: {placed() {}, rightClicked() {}, leftClicked() {}, broken() {}}, EntityEvents: entityEvents, ItemEvents: {crafted() {}, entityInteracted() {}},
        Java: {loadClass: n => n}, NativeEvents: {onEvent() {}}, Date: {now: () => time},
        ServerEvents: {tick() {}, commandRegistry: cb => { handlers.commands = cb }}})
    vm.runInContext(source, context)
    return {engine: vm.runInContext('mc8Motor', context), handlers}
}
let {engine, handlers} = load()
const a = player('a', 64), b = player('b', 1), c = player('c', 65)
const distant = player('d', 1, {}), inactive = player('e', 0)
assert.match(engine.publish(store, time, 'CTR-02', 'op'), /no habilitada/)
assert.match(engine.publish(store, time, 'CTR-42', 'op'), /no habilitada/)
assert.equal(raw(), '')
engine.publish(store, time, 'CTR-15', 'op')
const id = engine.read(store).active
assert.match(engine.publish(store, time, 'CTR-15', 'op'), /Ya está activa/)
for (const actor of [a,b,c,distant]) engine.activate(store, time, id, actor.getUuid())
let hp = 300
const boss = {getUuid: () => 'boss', getHealth: () => hp, getMaxHealth: () => 300,
    getX: () => 0, getY: () => 0, getZ: () => 0, getLevel: () => level}
function event(actor, amount) {
    return {getEntity: () => boss, getDamage: () => amount,
        getSource: () => ({getPlayer: () => actor}), getServer: () => server}
}
function hit(actor, amount) {
    const e = event(actor, amount)
    handlers.beforeHurt(e)
    hp = Math.max(0, hp - amount)
    handlers.afterHurt(e)
    handlers.afterHurt(e)
}
hit(a, 45)
hit(c, 50)
hit(distant, 50)
hit(inactive, 50)
hit(null, 65)
;({engine, handlers} = load())
hit(b, 100)
handlers.death(event(b, 100))
const publication = () => engine.read(store).publications[id]
assert.equal(publication().encounters.boss.damage.b, 40)
assert.equal(publication().encounters.boss.damage.a, 45)
assert.deepEqual(Object.keys(publication().receipts), ['a'])
assert.match(engine.status(store, time, id, 'a'), /15000 CC y 10 PG/)
const settled = raw()
handlers.death(event(b, 100))
assert.equal(raw(), settled)
// El Wither paga al monedero una sola vez, aunque el evento de muerte se repita.
assert.equal(wallet('a').cc, 15000)
assert.equal(wallet('a').pg, 10)
assert.equal(wallet('b').cc, 0)
time += 86400000
assert.match(engine.status(store, time, id, 'a'), /expired/)
engine.publish(store, time, 'CTR-15', 'op')
const next = engine.read(store).active
assert.notEqual(next, id)
assert.match(engine.activate(store, time, next, 'a'), /ya completada/)
assert.match(engine.activate(store, time, next, 'b'), /registrada/)
assert.match(engine.status(store, time, id, 'a'), /15000/)
engine.activate(store, time, next, 'e')
hp = 300
hit(b, 60)
hit(inactive, 240)
handlers.death(event(inactive, 240))
const coop = engine.read(store).publications[next]
assert.deepEqual(Object.keys(coop.receipts).sort(), ['b', 'e'])
assert.equal(coop.receipts.b.ccSim, coop.receipts.e.ccSim)
assert.equal(coop.receipts.b.pgSim, coop.receipts.e.pgSim)
for (const uuid of ['a', 'b', 'e']) assert.deepEqual([wallet(uuid).cc, wallet(uuid).pg], [15000, 10])
const state = engine.read(store)
state.chapter = 2
time += 86400000
values.set(motorKey, JSON.stringify(state))
assert.match(engine.publish(store, time, 'CTR-15', 'op'), /Capítulo no habilitado/)
console.log('OK · activación, vetos, daño, radio, atribución, expiración, reinicio y pago único al monedero.')
