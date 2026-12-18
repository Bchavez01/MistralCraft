// Objetivos que dependen de mods: hechos avisados por eventos, valores leídos del mod y combates compartidos.
// Cada gancho se registra aparte: si falta un mod, solo ese objetivo deja de avanzar y queda un aviso en el registro.
// mc8Fake sustituye una lectura por jugador. Lo usan el verificador del juego y las pruebas; nunca el progreso normal.
let mc8Fake = {}
let mc8Helpers = {}
let mc8Rides = {}
let mc8Watches = []
let mc8WantCache = {}
let mc8ReadFailed = {}

function mc8Once(read) {
    let done = false, value = null
    return () => {
        if (!done) value = read()
        done = true
        return value
    }
}

function mc8OnlinePlayer(server, uuid) {
    let players = server.getPlayerList().getPlayers()
    for (let index = 0; index < players.size(); index++) {
        if (String(players.get(index).getUuid()) === uuid) return players.get(index)
    }
    return null
}

function mc8FakeOf(player, name) {
    let fake = mc8Fake[String(player.getUuid())]
    return fake && name in fake ? fake[name] : undefined
}

// Tipos de objetivo abiertos del jugador: kill, place, event:harvest... Se recalcula solo cuando cambia su libro.
function mc8Wants(storage, uuid, kind) {
    let raw = String(storage.getString(mc8BookKey(uuid)))
    let cached = mc8WantCache[uuid]
    if (!cached || cached.raw !== raw) {
        let kinds = {}
        if (raw) {
            let books = mc8ReadBooks(storage, uuid).books
            for (let code in books) {
                if (!mc8Books[code]) continue
                for (let open of mc8OpenGoals(code, books[code], ['kill', 'place', 'event'])) {
                    kinds[open.goal.kind === 'event' ? 'event:' + open.goal.on : open.goal.kind] = true
                }
            }
        }
        cached = mc8WantCache[uuid] = {raw: raw, kinds: kinds}
    }
    return !!cached.kinds[kind]
}

// ev: {on, id, tags, amount, key y campos para by}. Devuelve los contadores que avanzaron.
function mc8BookEvent(storage, uuid, ev) {
    let counters = []
    mc8ChangeBooks(storage, uuid, (code, book) => {
        let changed = false
        for (let open of mc8OpenGoals(code, book, ['event'])) {
            let goal = open.goal, challenge = open.challenge
            if (goal.on !== ev.on || (goal.ids && !mc8Match(goal.ids, String(ev.id)))) continue
            if (ev.on === 'cast' && mc8WrongMagic(code, book, String(ev.id))) continue
            if (goal.tag && (ev.tags || []).indexOf(goal.tag) < 0) continue
            let key = goal.each ? String(ev[goal.by || 'key']) : 'total'
            let value = mc8Tally(book, challenge, goal, key, ev.amount === undefined ? 1 : ev.amount)
            changed = true
            if (mc8SetGoal(book, challenge, goal, Math.max(value, mc8Goal(book, challenge, goal)))) counters.push(mc8Counter(book, challenge, goal))
        }
        return changed
    })
    return counters
}

function mc8Tell(player, ev) {
    let storage = player.getServer().getPersistentData()
    let uuid = String(player.getUuid())
    if (!mc8Wants(storage, uuid, 'event:' + ev.on)) return
    mc8ShowCounters(player, mc8BookEvent(storage, uuid, ev))
}

// Lecturas de los mods. Devuelven null si el mod no responde; el aviso se registra una vez por lectura.
let mc8Readers = {
    vampirism_level: player => Number(Java.loadClass('de.teamlapen.vampirism.api.VampirismAPI').factionPlayerHandler(player).getCurrentLevel()),
    vampirism_skills: player => {
        let handler = Java.loadClass('de.teamlapen.vampirism.api.VampirismAPI').factionPlayerHandler(player)
        let faction = handler.getCurrentFactionPlayer()
        if (!faction.isPresent()) return 0
        let skills = faction.get().getSkillHandler()
        let registry = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').REGISTRY['get(net.minecraft.resources.ResourceLocation)'](
            Java.loadClass('net.minecraft.resources.ResourceLocation').parse('vampirism:skills'))
        let total = 0
        let iterator = registry.iterator()
        while (iterator.hasNext()) {
            if (skills['isSkillEnabled(de.teamlapen.vampirism.api.entity.player.skills.ISkill)'](iterator.next())) total++
        }
        return total
    },
    ars_glyphs: player => Number(Java.loadClass('com.hollingsworth.arsnouveau.setup.registry.CapabilityRegistry')
        .getPlayerDataCap(player).getKnownGlyphs().size()),
    // [{id, slot}] de todas las ranuras de Curios.
    worn: player => {
        let found = Java.loadClass('top.theillusivec4.curios.api.CuriosApi').getCuriosInventory(player)
        let worn = []
        if (!found.isPresent()) return worn
        let entries = found.get().getCurios().entrySet().iterator()
        while (entries.hasNext()) {
            let entry = entries.next()
            let stacks = entry.getValue().getStacks()
            for (let slot = 0; slot < stacks.getSlots(); slot++) {
                let stack = stacks.getStackInSlot(slot)
                if (!stack.isEmpty()) worn.push({id: String(stack.getId()), slot: String(entry.getKey())})
            }
        }
        return worn
    },
    ride: player => {
        let vehicle = player.getVehicle()
        return {type: vehicle ? mc8EntityId(vehicle) : '', dim: String(player.getLevel().getDimension()), x: Number(player.getX()),
            z: Number(player.getZ()), biome: mc8Biome(player), tick: Number(player.getServer().getTickCount())}
    },
    // Aldea de MCA donde está el jugador: {id, buildings: [{key, type, here, occupied}]}.
    village: player => {
        let manager = Java.loadClass('net.conczin.mca.server.world.data.VillageManager').get(player.getLevel())
        let found = manager['findNearestVillage(net.minecraft.world.entity.Entity)'](player)
        if (!found.isPresent()) return null
        let village = found.get()
        let pos = player.blockPosition()
        if (!village.isWithinBorder(pos, 0)) return null
        let at = spot => {
            let building = village.getBuildingAt(spot)
            return building.isPresent() ? building.get() : null
        }
        let here = at(pos)
        let homes = []
        village.forEachResidentHome((resident, home) => {
            let building = at(home)
            if (building) homes.push(building)
        })
        let buildings = []
        let entries = village.getBuildings().entrySet().iterator()
        while (entries.hasNext()) {
            let entry = entries.next()
            let building = entry.getValue()
            buildings.push({key: village.getId() + ':' + entry.getKey(), type: String(building.getType()),
                here: !!here && here.equals(building), occupied: homes.some(home => home.equals(building))})
        }
        return {id: String(village.getId()), buildings: buildings}
    }
}

function mc8Read(player, name, cache) {
    let fake = mc8FakeOf(player, name)
    if (fake !== undefined) return typeof fake === 'function' ? fake() : fake
    if (name in cache) return cache[name]
    let value = null
    try {
        value = mc8Readers[name](player)
    } catch (error) {
        if (!mc8ReadFailed[name]) mc8Report('Libros', 'No se pudo leer ' + name + ': ' + error)
        mc8ReadFailed[name] = true
    }
    cache[name] = value
    return value
}

// Objetos de Curios que sirven al objetivo.
function mc8Worn(player, challenge, goal, cache) {
    let worn = mc8Read(player, 'worn', cache)
    if (!worn) return null
    let ids = mc8Items(challenge, goal).ids
    return worn.filter(entry => ids[entry.id])
}

// Valor de partida al activar: el nivel del mod o lo que ya llevaba equipado.
function mc8StartValue(player, challenge, goal, cache) {
    if (goal.kind === 'worn') return (mc8Worn(player, challenge, goal, cache) || []).map(entry => entry.id)
    return mc8Read(player, goal.stat, cache) || 0
}

// Avance en vehículo desde la lectura anterior. Un salto mayor que 2 bloques por tick es un teletransporte y no suma.
function mc8RideStep(player, cache) {
    if ('rideStep' in cache) return cache.rideStep
    let uuid = String(player.getUuid())
    let now = mc8Read(player, 'ride', cache)
    let last = mc8Rides[uuid]
    let step = null
    if (now && now.type) {
        let delta = 0
        if (last && last.type === now.type && last.dim === now.dim && now.tick > last.tick) {
            let distance = Math.sqrt(Math.pow(now.x - last.x, 2) + Math.pow(now.z - last.z, 2))
            if (distance <= 2 * (now.tick - last.tick)) delta = distance
        }
        step = {type: now.type, delta: delta, biome: now.biome}
        mc8Rides[uuid] = now
    } else {
        delete mc8Rides[uuid]
    }
    cache.rideStep = step
    return step
}

// Edificios de MCA. La primera vez que el libro ve una aldea guarda sus edificios: no son nuevos. Después, un edificio
// nuevo se acredita si el jugador está dentro al aparecer; si no, se anota como ajeno.
function mc8BuildStep(player, book, cache) {
    let village = mc8Read(player, 'village', cache)
    if (!village) return
    if (!book.villages) book.villages = {}
    if (!book.builds) book.builds = {}
    let known = book.villages[village.id]
    if (!known) {
        book.villages[village.id] = village.buildings.map(building => building.key)
        cache.changed = true
        return
    }
    for (let building of village.buildings) {
        let mine = book.builds[building.key]
        if (mine) {
            if (building.occupied && !mine.occupied) mine.occupied = cache.changed = true
        } else if (known.indexOf(building.key) < 0) {
            if (building.here) book.builds[building.key] = {type: building.type, occupied: !!building.occupied}
            else known.push(building.key)
            cache.changed = true
        }
    }
}

// Valor de un objetivo stat, worn, ride o build. null: el mod no respondió.
function mc8SampleMod(player, book, challenge, goal, cache) {
    let base = ((book.base || {})[challenge.id] || {})[goal.name]
    if (goal.kind === 'stat') {
        let value = mc8Read(player, goal.stat, cache)
        if (value === null) return null
        base = base || 0
        if (goal.gain) return value - base
        return value > base ? value : Math.min(value, goal.count - 1)
    }
    if (goal.kind === 'worn') {
        let worn = mc8Worn(player, challenge, goal, cache)
        if (!worn) return null
        if (goal.mode === 'now') return worn.length
        let keys = {}
        for (let entry of worn) keys[goal.mode === 'slots' ? entry.slot : entry.id] = true
        if (goal.mode === 'slots') return Object.keys(keys).length
        let value = mc8Goal(book, challenge, goal)
        for (let id in keys) {
            if ((base || []).indexOf(id) >= 0) continue
            value = mc8Tally(book, challenge, {name: goal.name, each: 1}, id, 1)
            cache.changed = true
        }
        return value
    }
    if (goal.kind === 'ride') {
        let step = mc8RideStep(player, cache)
        if (!step || goal.vehicles.indexOf(step.type) < 0) return mc8Goal(book, challenge, goal)
        cache.changed = true
        return goal.by === 'biome' ? mc8Tally(book, challenge, goal, step.biome, 1) : mc8Tally(book, challenge, goal, 'total', step.delta)
    }
    if (!cache.built) cache.built = []
    if (cache.built.indexOf(book) < 0) {
        mc8BuildStep(player, book, cache)
        cache.built.push(book)
    }
    let value = 0
    for (let key in book.builds || {}) {
        let building = book.builds[key]
        if ((!goal.types || goal.types.indexOf(building.type) >= 0) && (!goal.occupied || building.occupied)) value++
    }
    return value
}

// Combates: mod del daño de magia, objetos en mano o equipados y aldeas.
function mc8MagicDamage(source) {
    try {
        let match = /^(ars_nouveau|irons_spellbooks):/.exec(String(source.typeHolder().getRegisteredName()))
        return match ? match[1] : ''
    } catch (error) {
        return ''
    }
}

function mc8Held(player) {
    let fake = mc8FakeOf(player, 'held')
    if (fake !== undefined) return fake
    let held = [String(player.getMainHandItem().getId()), String(player.getOffhandItem().getId())]
    try {
        // Los grimorios de Iron's se llevan en su ranura de Curios.
        for (let entry of mc8Readers.worn(player)) held.push(entry.id)
    } catch (error) {
        // Sin Curios solo cuentan las manos.
    }
    return held
}

function mc8InVillage(victim) {
    let level = victim.getLevel()
    let manager = level.structureManager()
    if (!manager.hasAnyStructureAt(victim.blockPosition())) return false
    return !!mc8FindPlace(victim, level, manager, ['#minecraft:village'])
}

// Comprobaciones al tick siguiente de un clic: cosecha, conversión de bloques, contenedores abiertos y doma.
function mc8Watch(entry) {
    if (mc8Watches.some(old => old.uuid === entry.uuid && old.kind === entry.kind && old.x === entry.x && old.y === entry.y && old.z === entry.z)) return
    if (mc8Watches.length > 200) mc8Watches.shift()
    mc8Watches.push(entry)
}

// Una calabaza, un melón o un fruto parecido creció ahí si un tallo vecino sigue unido a él. Uno colocado no lo tiene.
function mc8Grown(id, level, x, y, z) {
    let stem = mc8Stems[id]
    if (!stem) return false
    let sides = {west: [1, 0], east: [-1, 0], north: [0, 1], south: [0, -1]}
    return Object.keys(sides).some(facing => {
        let block = level.getBlock(x + sides[facing][0], y, z + sides[facing][1])
        if (String(block.getId()) !== stem) return false
        let state = block.getBlockState()
        let properties = state.getProperties().iterator()
        while (properties.hasNext()) {
            let property = properties.next()
            if (String(property.getName()) === 'facing') return String(state.getValue(property)) === facing
        }
        return false
    })
}

// Edad de un cultivo: {age, max}. Sin propiedad age: null.
function mc8Age(state) {
    let properties = state.getProperties().iterator()
    while (properties.hasNext()) {
        let property = properties.next()
        if (String(property.getName()) !== 'age') continue
        return {age: Number(state.getValue(property)), max: Number(Java.loadClass('java.util.Collections').max(property.getPossibleValues()))}
    }
    return null
}

let mc8RelicIdsCache = null
function mc8RelicIds() {
    if (!mc8RelicIdsCache) mc8RelicIdsCache = mc8Items({id: 'REL'}, {name: 'reliquias', kind: 'hold', items: mc8Relics}).ids
    return mc8RelicIdsCache
}

function mc8LootTable(entity) {
    if (!entity || typeof entity.getLootTable !== 'function') return ''
    let table = entity.getLootTable()
    return table ? String(table.location()) : ''
}

function mc8ResolveWatch(server, watch) {
    let player = mc8OnlinePlayer(server, watch.uuid)
    if (!player) return true
    if (watch.kind === 'tame') {
        let animal = watch.entity
        if (animal.isTame() && String(animal.getOwnerUUID()) === watch.uuid) {
            mc8Tell(player, {on: 'tame', id: watch.id, key: watch.id})
            return true
        }
        return server.getTickCount() > watch.tick + 20
    }
    let block = watch.level.getBlock(watch.x, watch.y, watch.z)
    let id = String(block.getId())
    if (watch.kind === 'harvest') {
        let age = id === watch.id ? mc8Age(block.getBlockState()) : null
        if (id !== watch.id || (age && age.age < watch.age)) mc8Tell(player, {on: 'harvest', id: watch.id, key: watch.id, crop: mc8CropOf[watch.id] || watch.id})
        return true
    }
    if (watch.kind === 'convert') {
        if (id === watch.id) return true
        mc8ShowCounters(player, mc8BookPlace(server.getPersistentData(), watch.uuid, watch.level,
            {id: id, dim: String(watch.level.getDimension()), x: watch.x, y: watch.y, z: watch.z}))
        return true
    }
    // Contenedor natural: Minecraft genera el botín al abrirlo y borra su tabla.
    let entity = block.getEntity()
    if (!entity || mc8LootTable(entity)) return server.getTickCount() > watch.tick + 5
    mc8Tell(player, {on: 'loot', id: watch.id, key: String(watch.level.getDimension()) + ':' + watch.x + ':' + watch.y + ':' + watch.z})
    let relics = mc8RelicIds()
    for (let slot = 0; slot < entity.getContainerSize(); slot++) {
        let item = String(entity.getItem(slot).getId())
        if (relics[item]) mc8Tell(player, {on: 'find', id: item, key: item})
    }
    return true
}

function mc8WatchTick(server) {
    if (!mc8Watches.length) return
    let tick = server.getTickCount()
    mc8Watches = mc8Watches.filter(watch => {
        if (watch.tick >= tick) return true
        try {
            return !mc8ResolveWatch(server, watch)
        } catch (error) {
            mc8Report('Libros', 'Falló una comprobación de ' + watch.kind + ': ' + error)
            return false
        }
    })
}

ServerEvents.tick(event => mc8WatchTick(event.server))

let mc8Reinforcer = /^securitycraft:(universal_block_reinforcer_lvl\d|key_panel)$/
function mc8ClickWatch(player, block, held, kinds) {
    let storage = player.getServer().getPersistentData()
    let uuid = String(player.getUuid())
    let pos = block.getPos()
    let id = String(block.getId())
    let base = {uuid: uuid, level: block.getLevel(), x: Number(pos.getX()), y: Number(pos.getY()), z: Number(pos.getZ()),
        tick: player.getServer().getTickCount(), id: id}
    if (kinds.harvest && mc8Wants(storage, uuid, 'event:harvest')) {
        let age = mc8Age(block.getBlockState())
        if (age ? age.age >= age.max : kinds.fruit && mc8Grown(id, base.level, base.x, base.y, base.z)) {
            mc8Watch(Object.assign({}, base, {kind: 'harvest', age: age ? age.age : 0}))
        }
    }
    if (kinds.convert && mc8Reinforcer.test(held) && mc8Wants(storage, uuid, 'place')) {
        mc8Watch(Object.assign({}, base, {kind: 'convert'}))
    }
    if (kinds.loot && (mc8Wants(storage, uuid, 'event:loot') || mc8Wants(storage, uuid, 'event:find'))) {
        let table = mc8LootTable(block.getEntity())
        if (table) mc8Watch(Object.assign({}, base, {kind: 'loot', id: table}))
    }
}

BlockEvents.rightClicked(event => {
    try {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player)) return
        let held = String(event.getItem().getId())
        let block = event.getBlock()
        if (String(block.getId()) === 'ars_nouveau:ritual_brazier' && /^ars_nouveau:ritual_/.test(held)) {
            mc8Tell(player, {on: 'ritual', id: held, key: held})
        }
        mc8ClickWatch(player, block, held, {harvest: true, convert: true, loot: true})
    } catch (error) {
        mc8Report('Libros', 'Falló un clic en un bloque: ' + error)
    }
})

BlockEvents.broken(event => {
    try {
        let player = event.getEntity()
        mc8MineBlock(player, event.getBlock())
        if (mc8ServerPlayer(player)) mc8ClickWatch(player, event.getBlock(), '', {harvest: true, fruit: true})
    } catch (error) {
        mc8Report('Libros', 'Falló un bloque roto: ' + error)
    }
})

// Animales: doma comprobada al tick siguiente.
ItemEvents.entityInteracted(event => {
    try {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player) || String(event.getHand()) !== 'MAIN_HAND') return
        let target = event.getTarget()
        let uuid = String(player.getUuid())
        if (typeof target.isTame === 'function' && !target.isTame() && mc8Wants(player.getServer().getPersistentData(), uuid, 'event:tame')) {
            mc8Watch({uuid: uuid, kind: 'tame', entity: target, id: mc8EntityId(target), x: 0, y: 0, z: String(target.getUuid()), tick: player.getServer().getTickCount()})
        }
    } catch (error) {
        mc8Report('Libros', 'Falló una interacción: ' + error)
    }
})

// Aldeanos de MCA: conversación y corazones.
function mc8Villager(player, target) {
    let type = mc8EntityId(target)
    if (!/^mca:(male|female)_villager$/.test(type)) return
    let villager = String(target.getUuid())
    mc8Tell(player, {on: 'talk', id: type, villager: villager})
    if (mc8Wants(player.getServer().getPersistentData(), String(player.getUuid()), 'event:hearts')) {
        let hearts = Number(target.getVillagerBrain().getMemoriesForPlayer(player).getHearts())
        mc8Tell(player, {on: 'hearts', id: type, villager: villager, amount: hearts})
    }
}

// Categoría de un lanzamiento: curacion, utilidad u ofensivo.
let mc8IronUtility = ['teleport', 'blood_step', 'frost_step', 'haste', 'invisibility', 'true_invisibility', 'evasion', 'charge',
    'abyssal_shroud', 'recall', 'portal', 'spider_aspect', 'oakskin', 'angel_wing', 'summon_horse', 'echoing_strikes', 'shield',
    'planar_sight', 'slow', 'heartstop', 'counterspell', 'gust', 'wall_of_fire', 'pocket_dimension', 'thunderstorm']
let mc8IronHealing = ['heal', 'greater_heal', 'blessing_of_life', 'healing_circle', 'cloud_of_regeneration', 'fortify']
function mc8CastTag(mod, parts) {
    if (mod === 'ars_nouveau') {
        if (parts.some(part => /glyph_heal$/.test(part))) return 'curacion'
        let offense = /glyph_(harm|ignite|cold_snap|flare|explosion|lightning|wind_shear|crush|fangs|wither|hex|summon_vex|summon_wolves|sonic_boom)$/
        return parts.some(part => offense.test(part)) ? 'ofensivo' : 'utilidad'
    }
    let name = parts[0].split(':').pop()
    if (mc8IronHealing.indexOf(name) >= 0) return 'curacion'
    return mc8IronUtility.indexOf(name) >= 0 ? 'utilidad' : 'ofensivo'
}

function mc8BookCast(player, mod, parts) {
    mc8Tell(player, {on: 'cast', id: mod, key: parts.join('/'), tags: [mc8CastTag(mod, parts)]})
}

// Arcane Anvil: no emite eventos. Con su menú abierto se compara cada tick la pieza de entrada con lo que tiene el jugador.
// Es una mejora si la entrada baja y aparece el mismo hechizo con más nivel.
let mc8Anvils = {}

// Hechizos de un objeto: {id: nivel}. Fuera de los pergaminos solo valen los objetos únicos ya mejorados.
function mc8SpellsOf(stack, input) {
    let spells = {}
    if (stack.isEmpty()) return spells
    let Container = Java.loadClass('io.redspace.ironsspellbooks.api.spells.ISpellContainer')
    if (!Container.isSpellContainer(stack)) return spells
    let container = Container.get(stack)
    if (!input && String(stack.getId()) !== 'irons_spellbooks:scroll' && !container.isImproved()) return spells
    let active = container.getActiveSpells()
    for (let index = 0; index < active.size(); index++) {
        let spell = active.get(index).spellData()
        spells[String(spell.getSpell().getSpellId())] = Number(spell.getLevel())
    }
    return spells
}

function mc8AnvilView(player, menu) {
    let view = {left: 0, input: {}, have: {}}
    let add = stack => {
        let spells = mc8SpellsOf(stack, false)
        for (let id in spells) {
            let key = id + '@' + spells[id]
            view.have[key] = (view.have[key] || 0) + Number(stack.getCount())
        }
    }
    let inventory = player.getInventory()
    for (let slot = 0; slot < inventory.getContainerSize(); slot++) add(inventory.getItem(slot))
    if (menu) {
        add(menu.getCarried())
        let stack = menu.getSlot(0).getItem()
        view.input = mc8SpellsOf(stack, true)
        view.left = stack.isEmpty() ? 0 : Number(stack.getCount())
    }
    return view
}

function mc8AnvilTick(player) {
    let uuid = String(player.getUuid())
    let menu = player.containerMenu
    let old = mc8Anvils[uuid]
    let open = !!menu && menu instanceof Java.loadClass('io.redspace.ironsspellbooks.gui.arcane_anvil.ArcaneAnvilMenu') &&
        mc8Wants(player.getServer().getPersistentData(), uuid, 'event:anvil')
    if (!open && !old) return
    let view = mc8AnvilView(player, open ? menu : null)
    if (open) mc8Anvils[uuid] = view
    else delete mc8Anvils[uuid]
    if (!old || !old.left) return
    for (let id in old.input) {
        // Si la pieza sigue entera en la ranura, no se gastó.
        if (view.input[id] === old.input[id] && view.left >= old.left) continue
        for (let key in view.have) {
            let cut = key.lastIndexOf('@')
            if (key.substring(0, cut) !== id || Number(key.substring(cut + 1)) <= old.input[id]) continue
            if (view.have[key] > (old.have[key] || 0)) {
                mc8Tell(player, {on: 'anvil', id: id, key: id})
                break
            }
        }
    }
}

// Adornos: la mesa de herrería tampoco avisa. Cuenta si se gastó la plantilla y la pieza adornada llegó al jugador.
let mc8Smiths = {}

function mc8TrimOf(stack) {
    if (stack.isEmpty()) return null
    let trim = stack['get(net.minecraft.core.component.DataComponentType)'](Java.loadClass('net.minecraft.core.component.DataComponents').TRIM)
    return trim ? {pattern: String(trim.pattern().getRegisteredName()), material: String(trim.material().getRegisteredName())} : null
}

function mc8TrimTick(player) {
    let uuid = String(player.getUuid())
    let menu = player.containerMenu
    let old = mc8Smiths[uuid]
    let open = !!menu && menu instanceof Java.loadClass('net.minecraft.world.inventory.SmithingMenu') &&
        mc8Wants(player.getServer().getPersistentData(), uuid, 'event:trim')
    if (!open && !old) return
    let view = mc8CutterView(player, open ? menu : null)
    view.have = {}
    let add = stack => {
        let trim = mc8TrimOf(stack)
        if (trim) view.have[trim.pattern] = (view.have[trim.pattern] || 0) + 1
    }
    let inventory = player.getInventory()
    for (let slot = 0; slot < inventory.getContainerSize(); slot++) add(inventory.getItem(slot))
    if (open) {
        add(menu.getCarried())
        let base = mc8TrimOf(menu.getSlot(1).getItem())
        let made = mc8TrimOf(menu.getSlot(3).getItem())
        // Mejorar a netherita una pieza ya adornada conserva su adorno: no es uno nuevo.
        view.made = made && !(base && base.pattern === made.pattern && base.material === made.material) ? made.pattern : ''
        mc8Smiths[uuid] = view
    } else {
        delete mc8Smiths[uuid]
    }
    if (!old || !old.made || !old.input) return
    if ((view.totals[old.input] || 0) < old.totals[old.input] && (view.have[old.made] || 0) > (old.have[old.made] || 0)) {
        mc8Tell(player, {on: 'trim', id: old.made, key: old.made})
    }
}

// Reparación en el yunque: herramienta o arma que recupera durabilidad. Renombrar o encantar no la recupera.
// Equipable reúne armaduras, escudos y élitros. Al sacar con Mayús el resultado llega vacío: se mira si el material repara.
function mc8Repaired(left, right, output) {
    if (left.isEmpty() || !left.isDamaged() || left.getItem() instanceof Java.loadClass('net.minecraft.world.item.Equipable')) return false
    if (!output.isEmpty()) return output.getDamageValue() < left.getDamageValue()
    return !right.isEmpty() && (String(right.getId()) === String(left.getId()) || left.getItem().isValidRepairItem(left, right))
}

// Eventos de NeoForge y de los mods. Cada uno por separado: si falta un mod, el resto sigue.
let mc8Hooks = {
    // MCA consume el clic en interactAt: EntityInteract, el que usa KubeJS, nunca llega.
    aldeanos: () => NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$EntityInteractSpecific'), event => {
        let player = event.getEntity()
        if (mc8ServerPlayer(player) && String(event.getHand()) === 'MAIN_HAND') mc8Villager(player, event.getTarget())
    }),
    // SecurityCraft convierte el bloque y cancela el evento dentro del mismo golpe: hay que mirar el bloque antes.
    reforzador: () => NativeEvents.onEvent('highest', Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$LeftClickBlock'), event => {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player)) return
        let held = String(player.getMainHandItem().getId())
        if (!mc8Reinforcer.test(held)) return
        let pos = event.getPos()
        mc8ClickWatch(player, player.getLevel().getBlock(Number(pos.getX()), Number(pos.getY()), Number(pos.getZ())), held, {convert: true})
    }),
    pociones: () => NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.brewing.PlayerBrewedPotionEvent'), event => {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player)) return
        let contents = event.getStack()['get(net.minecraft.core.component.DataComponentType)'](
            Java.loadClass('net.minecraft.core.component.DataComponents').POTION_CONTENTS)
        if (!contents || !contents.potion().isPresent()) return
        mc8Tell(player, {on: 'brew', id: String(contents.potion().get().getRegisteredName()), amount: Number(event.getStack().getCount())})
    }),
    ars: () => NativeEvents.onEvent('lowest', Java.loadClass('com.hollingsworth.arsnouveau.api.event.SpellCastEvent'), event => {
        if (event.getWorld().isClientSide() || event.isCanceled()) return
        let ctx = event.context
        let player = ctx.getUnwrappedCaster()
        if (!mc8ServerPlayer(player) || ctx.castingTile) return
        let parts = []
        for (let index = 0; index < event.spell.size(); index++) parts.push(String(event.spell.get(index).getRegistryName()))
        if (parts.length) mc8BookCast(player, 'ars_nouveau', parts)
    }),
    iron: () => NativeEvents.onEvent(Java.loadClass('io.redspace.ironsspellbooks.api.events.SpellOnCastEvent'), event => {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player) || ['SPELLBOOK', 'SCROLL', 'SWORD'].indexOf(String(event.getCastSource().name())) < 0) return
        mc8BookCast(player, 'irons_spellbooks', [String(event.getSpellId())])
    }),
    inscripciones: () => NativeEvents.onEvent('lowest', Java.loadClass('io.redspace.ironsspellbooks.api.events.InscribeSpellEvent'), event => {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player) || event.isCanceled()) return
        let spell = String(event.getSpellData().getSpell().getSpellId())
        mc8Tell(player, {on: 'inscribe', id: spell, key: spell})
    }),
    reliquias: () => NativeEvents.onEvent('lowest', Java.loadClass('it.hurts.sskirillss.relics.api.events.relic.leveling.RelicLevelChangeEvent'), event => {
        let player = event.getBearer()
        if (!mc8ServerPlayer(player) || event.isCanceled() || event.getDelta() <= 0) return
        let stack = event.getStack()
        let level = Number(stack.getItem().getRelicData(player, stack).getLevelingData().getLevel()) + Number(event.getDelta())
        let id = String(stack.getId())
        mc8Tell(player, {on: 'relic', id: id, key: id, amount: level})
    }),
    // Nacimiento atribuido por el juego a quien dio de comer. La cría sale de los progenitores: un huevo generador no pasa por aquí.
    crianza: () => NativeEvents.onEvent('lowest', Java.loadClass('net.neoforged.neoforge.event.entity.living.BabyEntitySpawnEvent'), event => {
        let player = event.getCausedByPlayer()
        if (event.isCanceled() || !mc8ServerPlayer(player)) return
        let species = mc8EntityId(event.getParentA())
        mc8Tell(player, {on: 'breed', id: species, key: species, species: species})
    }),
    // Llega al terminar de comer, con el alimento antes de gastarse.
    comida: () => NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingEntityUseItemEvent$Finish'), event => {
        let player = event.getEntity()
        if (!player.isPlayer() || !mc8ServerPlayer(player)) return
        let stack = event.getItem()
        if (!stack['get(net.minecraft.core.component.DataComponentType)'](Java.loadClass('net.minecraft.core.component.DataComponents').FOOD)) return
        mc8Tell(player, {on: 'eat', id: String(stack.getId()), key: String(stack.getId())})
    }),
    encantamientos: () => NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEnchantItemEvent'), event => {
        let player = event.getEntity()
        if (mc8ServerPlayer(player)) mc8Tell(player, {on: 'enchant', id: String(event.getEnchantedItem().getId())})
    }),
    reparaciones: () => NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.AnvilRepairEvent'), event => {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player) || !mc8Repaired(event.getLeft(), event.getRight(), event.getOutput())) return
        mc8Tell(player, {on: 'repair', id: String(event.getLeft().getId())})
    }),
    pistones: () => {
        NativeEvents.onEvent('lowest', Java.loadClass('net.neoforged.neoforge.event.level.PistonEvent$Pre'), mc8PistonStart)
        NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.level.PistonEvent$Post'), mc8PistonEnd)
    },
    comercio: () => NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.TradeWithVillagerEvent'), event => {
        let player = event.getEntity()
        if (!mc8ServerPlayer(player)) return
        let trader = event.getAbstractVillager()
        if (/^mca:(male|female)_villager$/.test(mc8EntityId(trader))) {
            mc8ContractCredit(player.getServer().getPersistentData(), Date.now(), String(player.getUuid()), 'trade',
                'trade', 1, {villager:String(trader.getUuid())})
        }
        let profession = typeof trader.getVillagerData === 'function' ? String(trader.getVillagerData().getProfession().name()) : mc8EntityId(trader)
        mc8Tell(player, {on: 'trade', id: profession, profession: profession, villager: String(trader.getUuid())})
    })
}

for (let name in mc8Hooks) {
    try {
        mc8Hooks[name]()
    } catch (error) {
        console.error('[Mistral Libros] No se registró el evento ' + name + ': ' + error)
    }
}

// Jefes compartidos: quien los daña queda anotado hasta su muerte. Solo se escuchan las criaturas de objetivos con assist.
function mc8BindAssist() {
    let registry = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ENTITY_TYPE
    if (!registry) return
    let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
    let mobs = {}
    for (let code in mc8Books) {
        for (let level of mc8Books[code].levels) {
            for (let challenge of level.challenges) {
                for (let goal of challenge.goals || []) if (goal.assist) goal.mobs.forEach(mob => { mobs[mob] = true })
            }
        }
    }
    for (let mob in mobs) {
        if (!registry['containsKey(net.minecraft.resources.ResourceLocation)'](ResourceLocation.parse(mob))) continue
        EntityEvents.afterHurt(mob, event => {
            let actor = event.getSource().getPlayer()
            if (!mc8ServerPlayer(actor)) return
            let victim = String(event.getEntity().getUuid())
            if (!mc8Helpers[victim]) mc8Helpers[victim] = {}
            mc8Helpers[victim][String(actor.getUuid())] = true
        })
    }
}

try {
    mc8BindAssist()
} catch (error) {
    console.error('[Mistral Libros] No se registraron los jefes compartidos: ' + error)
}
