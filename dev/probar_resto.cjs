// Prueba de la entrada normal: árbol de comandos, eventos de servidor y recarga con NBT simulado.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const {randomUUID} = require('node:crypto')
const source = fs.readFileSync(path.join(__dirname, '../kubejs/server_scripts/mistral_dev.js'), 'utf8')
let now = 100
const values = new Map()
const storage = {contains: key => values.has(key), getString: key => values.get(key) || '', putString: (key,value) => values.set(key,value)}
const server = {getPersistentData: () => storage, tell() {}, runCommandSilent() {}}
const level = {isClientSide: () => false}
function player(uuid, op = false) {
    return {uuid, op, getUuid: () => uuid, getServer: () => server, isPlayer: () => true, isFake: () => false,
        getLevel: () => level, tell(message) { this.last = message }}
}
const admin = player('inspector', true), alice = player('alice'), bob = player('bob')
function load() {
    const events = new Map()
    const subscriptions = name => (target, cb) => {
        const key = name + ':' + target
        assert(!events.has(key), 'doble registro ' + key)
        events.set(key, cb)
    }
    const node = name => ({name, children: {}, requires(check) {this.check = check; return this},
        executes(fn) {this.fn = fn; return this}, then(child) {this.children[child.name] = child; return this}})
    const arg = {create() {}, getResult: (ctx, key) => ctx.input[key]}
    let root
    const context = vm.createContext({BlockEvents: {placed() {}, rightClicked() {}, leftClicked() {}, broken() {}},
        Date: {now: () => now}, console,
        EntityEvents: {beforeHurt: subscriptions('pre'), afterHurt: subscriptions('post'), death: subscriptions('death')},
        ItemEvents: {crafted: subscriptions('crafted'), entityInteracted() {}}, Java: {loadClass: n => n === 'java.util.UUID' ? {randomUUID} : n},
        // Los libros también escuchan los lanzamientos: esta prueba conserva el primer registro, el de P06.
        NativeEvents: {onEvent(...args) { const [target, cb] = args.slice(-2); if (!events.has('native:' + target)) events.set('native:' + target, cb) }},
        ServerEvents: {tick() {}, commandRegistry(cb) {cb({commands: {literal: node, argument: node},
            arguments: {STRING: arg, GREEDY_STRING: arg}, register(tree) {assert(!root); root = tree}})}}
    })
    vm.runInContext(source, context)
    function command(actor, verb, id, data) {
        const branch = root.children[verb]
        const src = {hasPermission: n => actor.op && n <= 2, getPlayerOrException: () => actor}
        if (branch.check && !branch.check(src)) return 'denegado'
        const input = {}
        let leaf = branch
        for (const value of data === undefined ? [id] : [id, JSON.stringify(data)]) {
            leaf = Object.values(leaf.children)[0]
            input[leaf.name] = value
        }
        leaf.fn({source: src, input})
        return actor.last
    }
    return {command, events, credit:vm.runInContext('mc8ContractCredit', context)}
}
let {command,events} = load()
const initial = Array.from(values)
assert.equal(command(alice,'contratos','probar'),'denegado')
let summary = command(admin,'contratos','todos')
assert.match(summary,/Disponible en DEV \(34\)/)
assert.match(summary,/Pendiente \(26\)/)
assert.match(summary,/Inactivo \(4\)/)
let simulation = command(admin,'contratos','probar')
assert.match(simulation,/aprobados \(34\)/,simulation)
assert.match(simulation,/Fallos \(0\)/,simulation)
assert.deepEqual(Array.from(values),initial,'El chequeo debe preservar el NBT del mundo')
const pub = (code, verb='publicar') => command(admin,verb,code).match(/Publicada (\S+)/)[1]
const join = (p,id) => assert.match(command(p,'activar',id),/registrada/)
const status = (p,id) => command(p,'estado',id)
assert.equal(command(alice,'publicar','CTR-12'),'denegado')
const globalId = pub('CTR-12'), craftId = pub('CTR-21'), workId = pub('CTR-52'), magicId = pub('MAG-I-04','ensayo')
assert.match(command(admin,'publicar','CTR-42'), /no habilitada/)
function kill(p,victim) {
    events.get('death:minecraft:zombie')({getSource: () => ({getPlayer: () => p}),getEntity: () => ({getUuid: () => victim}),getServer: () => server})
}
kill(alice,'antes')
const group = [alice,bob,...['c','d','e','f'].map(n=>player(n))]
for(const p of group) join(p,globalId)
for(const [i,count] of [41,40,40,40,31,9].entries()) {
    for(let j=0;j<count;j++) {
        kill(group[i], i+'-'+j)
        kill(group[i], i+'-'+j)
    }
}
assert.match(status(alice,globalId), /completed.*200\/200.*8000 CC y 4 PG/)
assert.match(status(group[4],globalId), /6200 CC y 3 PG/)
assert.match(status(group[5],globalId), /sin liquidación/)
const second = pub('CTR-12')
join(alice,second)
kill(alice,'otro')
join(alice,craftId)
const craft = (p,n) => events.get('crafted:create:cogwheel')({getEntity: () => p, getItem: () => ({getCount: () => n}),getServer: () => server})
craft({...alice,isFake:()=>true},64)
assert.match(status(alice,craftId),/0\/64/)
craft(alice,1)
;({command,events} = load())
assert.match(status(alice,craftId),/1\/64/)
craft(alice,63)
craft(alice,64)
assert.match(status(alice,craftId),/64\/64.*4000 CC y 3 PG/)
for (const p of [alice,bob]) join(p,workId)
const act = (p,verb,body) => command(p,verb,workId,body)
act(alice,'postular',{nota:'Proyecto de prueba'})
act(bob,'adherir',{solicitud:'alice'})
const award = {nota:'Acta de adjudicación',solicitud:'alice',puntos:[30,25,20,15,10]}
assert.equal(act(alice,'adjudicar',award),'denegado')
assert.match(act({...alice,op:true},'adjudicar',award),/independencia/)
assert.match(act(admin,'adjudicar',award),/registrada/)
function stage(n, split, points) {
    return act(admin,'inspeccionar',{hito:n,obligatorios:true,nota:'Inspección de prueba',reparto:split,puntos:points})
}
assert.match(stage(1,{alice:[14000,0]}),/sumar/)
assert.match(stage(1,{alice:[10000,0],bob:[3000,0]}),/aceptado/)
assert.match(stage(1,{alice:[13000,0]}),/orden/)
assert.match(act(admin,'abandono',{nota:'Relevo'}),/conservados/)
assert.match(act({...alice,op:true},'adjudicar',{...award,solicitud:'bob'}),/no haya participado/)
act(bob,'postular',{nota:'Completar la obra'})
act(admin,'adjudicar',{...award,solicitud:'bob'})
stage(2); stage(3)
assert.match(stage(4,undefined,[39,10,10,10,10]),/mínimo/)
assert.match(stage(4,undefined,[40,10,10,10,10]),/aceptado/)
assert.match(status(bob,workId),/completed.*55000 CC y 16 PG/)
assert.match(status(alice,workId),/10000 CC y 0 PG/)
assert.match(command(admin,'publicar','CTR-52'),/anteriormente/)
join(alice,magicId);join(bob,magicId)
const native = suffix => [...events].find(([key]) => key.startsWith('native:') && key.endsWith(suffix))[1]
for(let i=0;i<20;i++){
    const tag=new Map()
    const ctx={getUnwrappedCaster:()=>alice,getPreviousContext:()=>null,isCanceled:()=>false,
        getCasterTool:()=>({getId:()=>'ars_nouveau:novice_spell_book'}),
        tag:{putString:(k,v)=>tag.set(k,v),getString:k=>tag.get(k)||''}}
    const cast={getWorld:()=>level,isCanceled:()=>false,context:ctx,
        spell:{size:()=>1,get:()=>({getRegistryName:()=>'ars:g'+(i%3)})}}
    native('.SpellCastEvent')(cast)
    const resolved={context:ctx,world:level}
    native('SpellResolveEvent$Post')(resolved)
    native('SpellResolveEvent$Post')(resolved)
}
assert.match(status(alice,magicId),/ars 20\/20.*4560 CC y 5 PG/)
function iron(source,id){
    native('.SpellOnCastEvent')({getEntity:()=>bob,getCastSource:()=>({name:()=>source}),getSpellId:()=>id})
}
iron('COMMAND','irons:x')
for(let i=0;i<20;i++) iron('SPELLBOOK','irons:'+i%2)
assert.match(status(bob,magicId),/20\/20.*2\/3.*sin liquidación/)
iron('SCROLL','irons:third')
assert.match(status(bob,magicId),/4560 CC y 5 PG/)
now+=86400000
assert.match(status(alice,second),/expired.*sin liquidación/)
assert.match(command(admin,'publicar','CTR-12'),/Límite/)
// Cortes de tiempo, empates y repetición por publicación y capítulo.
const credit = load().credit
const arrive = (id,actor,n,tick) => {
    for (let j=0;j<n;j++) credit(storage,now,actor,'kill',id,1,{victim:actor+'-'+tick+'-'+j,tick})
}
const race = pub('CTR-16')
arrive('minecraft:creeper','alice',15,1)
arrive('minecraft:creeper','bob',30,2)
now += 3600000
assert.match(status(alice,race),/2000 CC y 2 PG/)
assert.match(status(bob,race),/8000 CC y 6 PG/)
assert.match(command(admin,'publicar','CTR-20'),/48 h/)
now += 48*3600000
const tie = pub('CTR-16')
arrive('minecraft:creeper','alice',30,3)
arrive('minecraft:creeper','bob',30,3)
now += 3600000
assert.match(status(alice,tie),/held.*Empate.*sin premio/)
assert.match(status(bob,tie),/held.*sin premio/)
const photo = pub('CTR-53')
for (const biome of ['cherry_grove','desert','snowy_taiga','jungle']) credit(storage,now,'alice','photo','minecraft:'+biome,1,{frame:'duplicada'})
assert.match(status(alice,photo),/sin premio/)
for (const biome of ['desert','snowy_taiga','jungle']) credit(storage,now,'alice','photo','minecraft:'+biome,1,{frame:biome})
assert.match(status(alice,photo),/8000 CC y 5 PG/)
const skeletons = pub('CTR-11')
arrive('minecraft:skeleton','alice',24,4)
arrive('minecraft:skeleton','alice',24,4)
assert.match(status(alice,skeletons),/24\/25.*sin premio/)
arrive('minecraft:skeleton','alice',1,5)
assert.match(status(alice,skeletons),/4000 CC y 3 PG/)
now += 2*3600000
const repeat = pub('CTR-11')
arrive('minecraft:skeleton','alice',25,6)
assert.match(status(alice,repeat),/sin premio/)
console.log('OK · P03–P06 y 64 fichas. Simulación de 34 controladores, empates, parciales, duplicados y repetición por capítulo.')
