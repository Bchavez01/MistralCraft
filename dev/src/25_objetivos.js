// Objetivos con cantidad de los libros: fabricar, reunir, instalar, derrotar y avances del juego.
// Se guardan en book.count y, al llegar a la cantidad, el repaso periódico los acredita en book.seen.
let mc8Resolved = {}
let mc8Pending = {}

function mc8Goal(book, challenge, goal) {
    let counts = (book.count || {})[challenge.id] || {}
    return counts[goal.name] || 0
}

function mc8SetGoal(book, challenge, goal, value) {
    let next = Math.min(goal.count, Math.max(0, value))
    if (next === mc8Goal(book, challenge, goal)) return false
    if (!book.count) book.count = {}
    if (!book.count[challenge.id]) book.count[challenge.id] = {}
    book.count[challenge.id][goal.name] = next
    return true
}

// Contador de un objetivo: amarillo en curso, verde al llegar a la cantidad.
function mc8Counter(book, challenge, goal) {
    let value = mc8Goal(book, challenge, goal)
    return (value >= goal.count ? '§a' : '§e') + goal.name + ' ' + value + '/' + goal.count
}

// Muestra hasta tres contadores encima de la barra de objetos.
function mc8ShowCounters(player, counters) {
    if (counters.length) player.setStatusMessage(counters.slice(0, 3).join(' §7· '))
}

// Suma a un objetivo por claves: con each cuenta las claves que llegan a each; sin each, el total. max guarda el mayor valor.
function mc8Tally(book, challenge, goal, key, amount) {
    if (!book.tally) book.tally = {}
    let label = challenge.id + ' ' + goal.name
    let tally = book.tally[label] || {}
    let old = tally[key] || 0
    tally[key] = goal.max ? Math.max(old, amount) : old + amount
    book.tally[label] = tally
    let value = 0
    for (let name in tally) value += goal.each ? (tally[name] >= goal.each ? 1 : 0) : tally[name]
    return Math.floor(value)
}

// ID exacto o expresión que empieza por ^.
let mc8Patterns = {}
function mc8Match(list, id) {
    return list.some(entry => {
        if (entry.charAt(0) !== '^') return entry === id
        if (!mc8Patterns[entry]) mc8Patterns[entry] = new RegExp(entry)
        return mc8Patterns[entry].test(id)
    })
}

// Objetivos sin completar de un libro. kinds filtra por tipo. Excluye los desafíos completos, los objetivos pendientes y la ruta descartada.
function mc8OpenGoals(code, book, kinds) {
    let open = []
    for (let level of mc8Books[code].levels) {
        for (let challenge of level.challenges) {
            let seen = book.seen[challenge.id] || []
            if (mc8Done(book, challenge)) continue
            for (let goal of challenge.goals || []) {
                if (kinds.indexOf(goal.kind) >= 0 && seen.indexOf(goal.name) < 0 && !goal.pending && !mc8Closed(book, goal)) open.push({challenge: challenge, goal: goal})
            }
        }
    }
    return open
}

// Los objetivos de instalación buscan bloques; los demás, objetos.
function mc8ItemRegistry(blocks) {
    let registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
    return blocks ? registries.BLOCK : registries.ITEM
}

// Objetos que sirven para un objetivo: [{id, key, item}]. key separa los grupos. Se calcula una vez por carga.
function mc8Items(challenge, goal) {
    let cache = challenge.id + ' ' + goal.name
    if (mc8Resolved[cache]) return mc8Resolved[cache]
    let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
    let blocks = goal.kind === 'place'
    let registry = mc8ItemRegistry(blocks)
    let ids = {}
    for (let entry of goal.items) {
        let mark = entry.charAt(0)
        if (mark === '#') {
            let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
            let tag = Java.loadClass('net.minecraft.tags.TagKey').create(blocks ? Registries.BLOCK : Registries.ITEM, ResourceLocation.parse(entry.substring(1)))
            let holders = registry.getTagOrEmpty(tag).iterator()
            while (holders.hasNext()) ids[String(holders.next().getRegisteredName())] = true
        } else if (mark === '^') {
            let pattern = new RegExp(entry)
            let keys = registry.keySet().iterator()
            while (keys.hasNext()) {
                let id = String(keys.next())
                if (pattern.test(id)) ids[id] = true
            }
        } else if (registry['containsKey(net.minecraft.resources.ResourceLocation)'](ResourceLocation.parse(entry))) {
            ids[entry] = true
        }
    }
    let splitter = goal.group ? new RegExp(goal.group) : null
    let found = []
    for (let id in ids) {
        let match = splitter ? splitter.exec(id) : null
        if (splitter && !match) continue
        found.push({id: id, key: match ? match[1] : 'total',
            item: registry['get(net.minecraft.resources.ResourceLocation)'](ResourceLocation.parse(id))})
    }
    if (!found.length) mc8Report('Libros', 'Ningún objeto instalado sirve para ' + cache)
    found.ids = ids
    mc8Resolved[cache] = found
    return found
}

// Unidades de un objeto según la estadística personal. KubeJS puede sustituir getStats() por su propio contador.
function mc8Crafted(player, item) {
    let stats = player.getStats()
    if (typeof stats.getItemsCrafted === 'function') return Number(stats.getItemsCrafted(item))
    return Number(stats['getValue(net.minecraft.stats.StatType,java.lang.Object)'](
        Java.loadClass('net.minecraft.stats.Stats').ITEM_CRAFTED, item))
}

// Minecraft no suma a la estadística lo que se saca con Mayús + clic del cortapiedras, de la mesa de herrería ni de la
// Cooking Pot. Mientras están abiertos se compara cada tick: solo se acredita lo obtenido si a la vez se gastó el
// material puesto (cortapiedras), la plantilla (herrería) o el plato servido en la olla (dish).
let mc8Cutters = {}
let mc8Stations = null

function mc8Station(menu) {
    if (!mc8Stations) {
        mc8Stations = []
        for (let station of [{menu: 'net.minecraft.world.inventory.StonecutterMenu'}, {menu: 'net.minecraft.world.inventory.SmithingMenu'},
            {menu: 'vectorwing.farmersdelight.common.block.entity.container.CookingPotMenu', dish: 8}]) {
            try {
                mc8Stations.push({type: Java.loadClass(station.menu), dish: station.dish || 0})
            } catch (error) {
                console.error('[Mistral Libros] No se reconoce ' + station.menu + ': ' + error)
            }
        }
    }
    return menu ? mc8Stations.filter(station => menu instanceof station.type)[0] || null : null
}

// Cantidades en el inventario, el cursor y la ranura de entrada. El resultado sin recoger no cuenta.
function mc8CutterView(player, menu, dish) {
    let view = {input: '', totals: {}}
    let add = stack => {
        if (stack.isEmpty()) return ''
        let id = String(stack.getId())
        view.totals[id] = (view.totals[id] || 0) + Number(stack.getCount())
        return id
    }
    let inventory = player.getInventory()
    for (let slot = 0; slot < inventory.getContainerSize(); slot++) add(inventory.getItem(slot))
    if (menu) {
        add(menu.getCarried())
        if (dish) view.dish = mc8Served(menu, dish)
        else view.input = add(menu.getSlot(0).getItem())
    }
    return view
}

// Herrería: un adorno entrega la misma pieza que se puso. Devuelve su id, o '' si la mesa la transforma en otra.
function mc8SamePiece(menu) {
    if (!(menu instanceof Java.loadClass('net.minecraft.world.inventory.SmithingMenu'))) return ''
    let base = menu.getSlot(1).getItem(), made = menu.getSlot(3).getItem()
    return !base.isEmpty() && !made.isEmpty() && String(base.getId()) === String(made.getId()) ? String(made.getId()) : ''
}

// Plato servido en la olla, todavía sin recoger.
function mc8Served(menu, slot) {
    let stack = menu.getSlot(slot).getItem()
    return stack.isEmpty() ? null : {id: String(stack.getId()), count: Number(stack.getCount())}
}

// Objetos que el jugador tiene pendiente fabricar: {id: item}.
function mc8CutterGoals(player) {
    let books = mc8ReadBooks(player.getServer().getPersistentData(), String(player.getUuid())).books
    let wanted = {}
    for (let code in books) {
        if (!mc8Books[code]) continue
        for (let open of mc8OpenGoals(code, books[code], ['craft'])) {
            for (let entry of mc8Items(open.challenge, open.goal)) wanted[entry.id] = entry.item
        }
    }
    return wanted
}

function mc8CutterTick(player) {
    let uuid = String(player.getUuid())
    let menu = player.containerMenu
    let station = mc8Station(menu)
    let open = !!station
    let old = mc8Cutters[uuid]
    // Al pasar de una estación a otra no hay nada que comparar.
    if (old && open && old.menu !== menu) old = null
    if (!open && !old) return
    let view = mc8CutterView(player, open ? menu : null, open ? station.dish : 0)
    view.menu = menu
    view.slot = open ? station.dish : 0
    view.same = open ? mc8SamePiece(menu) : ''
    // La olla conserva su contenido al cerrarla: se lee lo que quedó.
    if (!open && old.slot) view.dish = mc8Served(old.menu, old.slot)
    view.wanted = old ? old.wanted : mc8CutterGoals(player)
    view.stats = {}
    for (let id in view.wanted) view.stats[id] = mc8Crafted(player, view.wanted[id])
    if (open) mc8Cutters[uuid] = view
    else delete mc8Cutters[uuid]
    if (old && old.slot) {
        let dish = old.dish
        if (!dish || !view.wanted[dish.id]) return
        let spent = dish.count - (view.dish && view.dish.id === dish.id ? view.dish.count : 0)
        let missing = Math.min(spent, (view.totals[dish.id] || 0) - (old.totals[dish.id] || 0)) - (view.stats[dish.id] - old.stats[dish.id])
        if (missing <= 0) return
        Item.of(dish.id).onCraftedBy(player.getLevel(), player, missing)
        view.stats[dish.id] += missing
        return
    }
    // También vale la pieza puesta y gastada por completo entre dos lecturas.
    let input = old && (old.input || view.input)
    if (!input || (old.totals[input] || 0) <= (view.totals[input] || 0)) return
    for (let id in view.wanted) {
        if (id === old.same) {
            // Adornar no es fabricar, pero el juego lo suma a la estadística con clic normal: se descuenta.
            let extra = view.stats[id] - old.stats[id]
            if (extra > 0) {
                Item.of(id).onCraftedBy(player.getLevel(), player, -extra)
                view.stats[id] -= extra
            }
            continue
        }
        let missing = (view.totals[id] || 0) - (old.totals[id] || 0) - (view.stats[id] - old.stats[id])
        if (id === input || missing <= 0) continue
        Item.of(id).onCraftedBy(player.getLevel(), player, missing)
        view.stats[id] += missing
    }
}

// Unidades por grupo: fabricadas según la estadística personal o presentes en el inventario.
function mc8Measure(player, challenge, goal) {
    let totals = {}
    let items = mc8Items(challenge, goal)
    if (goal.kind === 'craft') {
        for (let entry of items) {
            let amount = mc8Crafted(player, entry.item)
            if (amount) totals[entry.key] = (totals[entry.key] || 0) + amount
        }
        return totals
    }
    let keys = {}
    for (let entry of items) keys[entry.id] = entry.key
    let inventory = player.getInventory()
    for (let slot = 0; slot < inventory.getContainerSize(); slot++) {
        let stack = inventory.getItem(slot)
        if (stack.isEmpty()) continue
        let key = keys[String(stack.getId())]
        if (key) totals[key] = (totals[key] || 0) + Number(stack.getCount())
    }
    return totals
}

// advancement, give y clear no aceptan un UUID como jugador: se ejecutan como él, con @s.
function mc8RunAs(server, uuid, text) {
    server.runCommandSilent('execute as ' + uuid + ' run ' + text)
}

// Al activar: lo fabricado o guardado hasta ahora no cuenta, y los avances usados por el libro vuelven a estar pendientes.
function mc8StartGoals(player, code, book) {
    book.base = {}
    let cache = {}
    for (let open of mc8OpenGoals(code, book, ['craft', 'hold', 'done', 'stat', 'worn'])) {
        if (open.goal.kind === 'done') {
            if (player.isAdvancementDone(open.goal.advancement)) {
                mc8RunAs(player.getServer(), String(player.getUuid()), 'advancement revoke @s only ' + open.goal.advancement)
            }
            continue
        }
        if (open.goal.kind === 'stat' || open.goal.kind === 'worn') {
            if (!book.base[open.challenge.id]) book.base[open.challenge.id] = {}
            book.base[open.challenge.id][open.goal.name] = mc8StartValue(player, open.challenge, open.goal, cache)
            continue
        }
        let totals = mc8Measure(player, open.challenge, open.goal)
        if (!Object.keys(totals).length) continue
        if (!book.base[open.challenge.id]) book.base[open.challenge.id] = {}
        book.base[open.challenge.id][open.goal.name] = totals
    }
}

// Lee fabricación, inventario, avances y valores de los mods. Conserva el máximo alcanzado.
function mc8SampleGoals(player, code, book, cache) {
    let counters = []
    cache = cache || {}
    // Las lecturas de mods que guardan claves sin cambiar la cantidad marcan cache.changed.
    cache.changed = false
    for (let open of mc8OpenGoals(code, book, ['craft', 'hold', 'done', 'stat', 'worn', 'ride', 'build'])) {
        let challenge = open.challenge, goal = open.goal
        let value = 0
        if (['stat', 'worn', 'ride', 'build'].indexOf(goal.kind) >= 0) {
            value = mc8SampleMod(player, book, challenge, goal, cache)
            if (value === null) continue
        } else if (goal.kind === 'done') {
            value = player.isAdvancementDone(goal.advancement) ? 1 : 0
        } else {
            let totals = mc8Measure(player, challenge, goal)
            let base = ((book.base || {})[challenge.id] || {})[goal.name] || {}
            if (goal.each) {
                if (!book.groups) book.groups = {}
                let label = challenge.id + ' ' + goal.name
                let groups = book.groups[label] || []
                for (let key in totals) {
                    if (totals[key] - (base[key] || 0) >= goal.each && groups.indexOf(key) < 0) groups.push(key)
                }
                book.groups[label] = groups
                value = groups.length
            } else {
                value = (totals.total || 0) - (base.total || 0)
            }
        }
        if (mc8SetGoal(book, challenge, goal, Math.max(value, mc8Goal(book, challenge, goal)))) counters.push(mc8Counter(book, challenge, goal))
    }
    mc8ShowCounters(player, counters)
    return counters.length > 0 || cache.changed
}

// Recorre los libros activos del jugador y guarda si change(code, book) anotó algo.
function mc8ChangeBooks(storage, uuid, change) {
    let state = mc8ReadBooks(storage, uuid)
    let changed = false
    for (let code in state.books) {
        if (mc8Books[code] && change(code, state.books[code])) changed = true
    }
    if (!changed) return
    mc8Save(storage, mc8BookKey(uuid), JSON.stringify(state))
    mc8Pending[uuid] = true
}

// Una baja vale para el objetivo si cumple todas sus condiciones.
function mc8KillFits(code, book, goal, kill) {
    if (goal.dims && goal.dims.indexOf(kill.dimension) < 0) return false
    if (kill.helper && !goal.assist) return false
    if (!(goal.monster || goal.arrow ? kill.monster : goal.mobs.indexOf(kill.type) >= 0)) return false
    if ((goal.arrow && !kill.arrow) || (goal.magic && (!kill.magic || mc8WrongMagic(code, book, kill.magic)))) return false
    if (goal.afterLevel && !book.receipts[code + '-' + goal.afterLevel + '-bono']) return false
    if (goal.other && goal.other.some(id => ((book.victims || {})[id] || []).indexOf(kill.victim) >= 0)) return false
    if ((goal.bow && !kill.bow()) || (goal.wild && kill.owned())) return false
    if (goal.holding && !kill.held().some(id => goal.holding.indexOf(id) >= 0 && !mc8WrongMagic(code, book, id.split(':')[0]))) return false
    return !goal.village || kill.village()
}

// kill: {type, dimension, monster, arrow, magic (mod del hechizo o vacío), victim, helper, held(), village(), bow(), owned()}. Devuelve los contadores que avanzaron.
// helper: dañó a la víctima sin darle el golpe final. Solo vale para los objetivos con assist.
function mc8BookKill(storage, uuid, kill) {
    let counters = []
    mc8ChangeBooks(storage, uuid, (code, book) => {
        let changed = false
        for (let open of mc8OpenGoals(code, book, ['kill'])) {
            let goal = open.goal, challenge = open.challenge
            if (!mc8KillFits(code, book, goal, kill)) continue
            let value = goal.each ? mc8Tally(book, challenge, goal, goal.by === 'dim' ? kill.dimension : kill.type, 1)
                : mc8Goal(book, challenge, goal) + 1
            changed = true
            if (!mc8SetGoal(book, challenge, goal, Math.max(value, mc8Goal(book, challenge, goal)))) continue
            counters.push(mc8Counter(book, challenge, goal))
            if (goal.assist) {
                // El jefe que hizo avanzar el objetivo se recuerda para exigir otro combate en los desafíos con other.
                if (!book.victims) book.victims = {}
                book.victims[challenge.id] = (book.victims[challenge.id] || []).concat(kill.victim).slice(-20)
            }
        }
        return changed
    })
    return counters
}

// spot: {id, dim, x, y, z}. Solo cuentan los bloques que siguen donde el jugador los puso.
function mc8BookPlace(storage, uuid, level, spot) {
    let counters = []
    let stands = old => old.dim === spot.dim && level.hasChunk(old.x >> 4, old.z >> 4) &&
        String(level.getBlock(old.x, old.y, old.z).getId()) === old.id
    mc8ChangeBooks(storage, uuid, (code, book) => {
        let changed = false
        for (let open of mc8OpenGoals(code, book, ['place'])) {
            let goal = open.goal
            if (!mc8Items(open.challenge, goal).ids[spot.id]) continue
            if (!book.spots) book.spots = {}
            let label = open.challenge.id + ' ' + goal.name
            let spots = (book.spots[label] || []).filter(old => stands(old) &&
                !(old.x === spot.x && old.y === spot.y && old.z === spot.z) && !(goal.distinct && old.id === spot.id))
            spots.push(spot)
            book.spots[label] = spots
            if (mc8SetGoal(book, open.challenge, goal, spots.length)) counters.push(mc8Counter(book, open.challenge, goal))
            changed = true
        }
        return changed
    })
    return counters
}

// KubeJS devuelve mod:criatura. El método original devuelve entity.mod.criatura.
function mc8EntityId(entity) {
    let id = String(entity.getType())
    return id.indexOf('entity.') === 0 ? id.substring(7).replace('.', ':') : id
}

// El proyectil recuerda el arma que lo disparó: tener un arco en la mano no basta.
function mc8FromBow(direct) {
    if (!direct || direct.isPlayer()) return false
    let weapon = direct.getWeaponItem()
    return !!weapon && !weapon.isEmpty() && weapon.getItem() instanceof Java.loadClass('net.minecraft.world.item.ProjectileWeaponItem')
}

EntityEvents.death(event => {
    try {
        let source = event.getSource()
        let actor = source.getPlayer()
        let victim = event.getEntity()
        let id = String(victim.getUuid())
        let helpers = mc8Helpers[id]
        delete mc8Helpers[id]
        let player = mc8ServerPlayer(actor)
        if (!player && !helpers) return
        // KubeJS renombra getDirectEntity() a getImmediate().
        let direct = source.getImmediate()
        let kill = {type: mc8EntityId(victim), dimension: String(victim.getLevel().getDimension()), monster: !!victim.isMonster(),
            arrow: !!direct && /arrow$/.test(mc8EntityId(direct)), magic: mc8MagicDamage(source), victim: id,
            held: mc8Once(() => player ? mc8Held(actor) : []),
            bow: mc8Once(() => mc8FromBow(direct)),
            owned: mc8Once(() => typeof victim.getOwnerUUID === 'function' && !!victim.getOwnerUUID()),
            village: mc8Once(() => player && mc8FakeOf(actor, 'inVillage') !== undefined ? mc8FakeOf(actor, 'inVillage') : mc8InVillage(victim))}
        let server = victim.getServer()
        if (player) {
            kill.tick = server.getTickCount()
            if (kill.monster) mc8ContractCredit(server.getPersistentData(),Date.now(),String(actor.getUuid()),'council','combate',1,kill)
            mc8ContractCredit(server.getPersistentData(), Date.now(), String(actor.getUuid()), 'kill', kill.type, 1, kill)
            mc8ShowCounters(actor, mc8BookKill(server.getPersistentData(), String(actor.getUuid()), kill))
        }
        for (let helper in helpers || {}) {
            if (player && helper === String(actor.getUuid())) continue
            let counters = mc8BookKill(server.getPersistentData(), helper, Object.assign({}, kill, {helper: true}))
            let online = mc8OnlinePlayer(server, helper)
            if (online) mc8ShowCounters(online, counters)
        }
    } catch (error) {
        mc8Report('Libros', 'Falló el registro de una baja: ' + error)
    }
})

BlockEvents.placed(event => {
    try {
        mc8MarkPlaced(event.getBlock())
        let actor = event.getEntity()
        if (!actor || !actor.isPlayer() || !mc8ServerPlayer(actor)) return
        let block = event.getBlock()
        let pos = block.getPos()
        mc8ShowCounters(actor, mc8BookPlace(actor.getServer().getPersistentData(), String(actor.getUuid()), event.getLevel(), {id: String(block.getId()),
            dim: String(event.getLevel().getDimension()), x: Number(pos.getX()), y: Number(pos.getY()), z: Number(pos.getZ())}))
    } catch (error) {
        mc8Report('Libros', 'Falló el registro de un bloque: ' + error)
    }
})
