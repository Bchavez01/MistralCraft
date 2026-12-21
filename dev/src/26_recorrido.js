// Verificador de un libro en un mundo desechable: /mcdev verificar <libro>. Provoca cada objetivo pendiente y deja que
// la detección normal lo acredite. Buscar y generar terreno detiene el servidor unos segundos.
// Exploración: viaja al sitio real. Bajas: crea la criatura y la derrota en nombre del jugador. Fabricación: suma la misma
// estadística que la mesa de trabajo. Inventario: entrega los objetos. Instalación: pone bloques y avisa al registro.
// Avances: los concede. No demuestra que Create conceda sus avances ni que una receta funcione.
// Hechos de mods (pociones, hechizos, comercio...): los entrega al motor como lo haría su evento. Lecturas de mods
// (nivel de Vampirism, Curios, escoba, aldea de MCA): las sustituye con mc8Fake mientras dura el paso. Comprueba el
// cómputo del libro, no que el mod avise. Minería, cosecha y cría sí pasan por el juego: rompe bloques reales y hace nacer
// crías. Cada resultado indica si fue [REAL], [SIMULADO] o una parte de cada. En Magia y Noche recorre la ruta elegida. En Vida, la A, o la B con /mcdev verificar VID B.
let mc8Tour = null
let mc8TourServer = null

// Lo que provoca el verificador es de prueba: no suma a ningún contrato (fallo visto en el juego el 20 de diciembre de 2026,
// cuando /mcdev verificar MAG sumó 60 bajas a CTR-18).
function mc8InTour(uuid) {
    return !!mc8Tour && mc8Tour.uuid === String(uuid)
}

function mc8TourSteps(code, book, route) {
    let steps = []
    for (let level of mc8Books[code].levels) {
        for (let challenge of level.challenges) {
            for (let name of Object.keys(challenge.biomes || {})) {
                steps.push({challenge: challenge, name: name, biomes: challenge.biomes[name].map(id => 'minecraft:' + id), order: 0})
            }
            for (let name of challenge.places || []) {
                for (let order = 1; order <= (challenge.repeat || 1); order++) {
                    steps.push({challenge: challenge, name: name, places: mc8Places[name], order: challenge.repeat ? order : 0})
                }
            }
            if (!challenge.pending) {
                for (let goal of challenge.goals || []) {
                    if (goal.pending || (goal.route && goal.route !== route) || goal.afterLevel) continue
                    steps.push({challenge: challenge, name: goal.name, goal: goal, order: 0})
                }
            }
        }
    }
    return steps.filter(step => !mc8TourDone(step, book))
}

// order: cuántos lugares distintos deben constar. Cero: basta el nombre del objetivo.
// Un desafío completo por la otra ruta también cierra el paso.
function mc8TourDone(step, book) {
    if (mc8Done(book, step.challenge)) return true
    let seen = book.seen[step.challenge.id] || []
    return step.order ? seen.length >= step.order : seen.indexOf(step.name) >= 0
}

function mc8TourBiome(player, level, step) {
    let pair = level.findClosestBiome3d(holder => step.biomes.indexOf(String(holder.getRegisteredName())) >= 0,
        player.blockPosition(), 6400, 32, 64)
    if (!pair) throw Error('no hay ninguno a menos de 6.400 bloques')
    return pair.getFirst()
}

// Centro de la primera pieza de la estructura más cercana que el libro aún no tenga.
function mc8TourPlace(player, level, step, seen) {
    let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
    let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
    let registry = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
    let set = null
    if (step.places[0].charAt(0) === '#') {
        let tag = Java.loadClass('net.minecraft.tags.TagKey').create(Registries.STRUCTURE, ResourceLocation.parse(step.places[0].substring(1)))
        set = registry.getOrCreateTag(tag)
    } else {
        let ArrayList = Java.loadClass('java.util.ArrayList')
        let list = new ArrayList()
        for (let id of step.places) {
            list.add(registry.wrapAsHolder(registry['get(net.minecraft.resources.ResourceLocation)'](ResourceLocation.parse(id))))
        }
        set = Java.loadClass('net.minecraft.core.HolderSet')['direct(java.util.List)'](list)
    }
    let generator = level.getChunkSource().getGenerator()
    // Los desvíos evitan repetir siempre el lugar más cercano cuando se exigen dos distintos.
    let shifts = [[0, 0]]
    for (let far of [4000, 12000, 24000]) shifts.push([far, 0], [0, far], [-far, 0], [0, -far])
    for (let shift of shifts) {
        let from = player.blockPosition()['offset(int,int,int)'](shift[0], 0, shift[1])
        let pair = generator.findNearestMapStructure(level, set, from, 100, false)
        if (!pair) continue
        let x = pair.getFirst().getX() >> 4, z = pair.getFirst().getZ() >> 4
        if (seen.indexOf(String(level.getDimension()) + ':' + x + ':' + z) >= 0) continue
        let start = level['getChunk(int,int)'](x, z).getStartForStructure(pair.getSecond()['value()']())
        if (!start || !start.isValid()) throw Error('la estructura de ' + x + ', ' + z + ' no se generó')
        return start.getPieces().get(0).getBoundingBox().getCenter()
    }
    throw Error('no hay ninguna nueva buscando desde 24.000 bloques a la redonda')
}

function mc8TourMove(server, uuid, point, dimension) {
    server.runCommandSilent('execute in ' + (dimension || 'minecraft:overworld') + ' run tp ' + uuid + ' ' + point.join(' '))
}

// Mod de los hechizos de la ruta que se verifica.
function mc8TourMagic() {
    let magic = mc8Books[mc8Tour.code].magic
    return magic ? magic[mc8Tour.route][0] : 'irons_spellbooks'
}

// Crea las criaturas que faltan, hasta diez, y las derrota en el mismo instante. mobs: con each, los tipos que el objetivo aún no tiene.
function mc8TourKill(server, uuid, goal, missing, mobs) {
    let run = text => server.runCommandSilent(text)
    // generic_kill atraviesa el límite de daño y el sueño de los jefes de Cataclysm, y conserva al jugador como autor.
    let mod = mc8TourMagic()
    let source = (!goal.magic ? 'minecraft:generic_kill' : mod === 'ars_nouveau' ? 'ars_nouveau:spell' : 'irons_spellbooks:fire_magic') + ' by ' + uuid
    if (goal.holding) mc8TourFake(uuid).held = [goal.holding.filter(id => !goal.magic || id.indexOf(mod + ':') === 0)[0]]
    // La aldea se da por pisada: su detección es la misma de Exploración, que tiene su propio ensayo.
    if (goal.village) mc8TourFake(uuid).inVillage = true
    for (let count = 0; count < Math.min(10, missing); count++) {
        run('execute at ' + uuid + ' run summon ' + mobs[goal.each ? count % mobs.length : 0] +
            ' ~ ~2 ~ {Tags:["mc8_prueba"],NoAI:1b,Silent:1b,Health:1f,DeathLootTable:"minecraft:empty"}')
    }
    if (goal.arrow || goal.bow) {
        run('execute at ' + uuid + ' run summon minecraft:arrow ~ ~6 ~ {Tags:["mc8_flecha"],NoGravity:1b,pickup:0b,weapon:{id:"minecraft:bow",count:1}}')
        source = 'minecraft:arrow by @e[tag=mc8_flecha,limit=1] from ' + uuid
    }
    run('execute as @e[tag=mc8_prueba] run damage @s 100000 ' + source)
    run('kill @e[tag=mc8_flecha]')
    mc8Tour.clean = ['kill @e[tag=mc8_prueba]']
}

// Objetos para cumplir la cantidad: uno solo, o uno distinto por cada grupo o bloque.
function mc8TourItems(challenge, goal) {
    let chosen = [], keys = {}
    for (let entry of mc8Items(challenge, goal)) {
        let key = goal.distinct ? entry.id : entry.key
        if (keys[key] || chosen.length >= (goal.each || goal.distinct ? goal.count : 1)) continue
        keys[key] = true
        chosen.push(entry)
    }
    return chosen
}

function mc8TourGoal(server, player, step, book) {
    let goal = step.goal, uuid = mc8Tour.uuid
    let level = player.getLevel()
    let missing = goal.count - mc8Goal(book, step.challenge, goal)
    let wanted = goal.dims ? goal.dims[0] : 'minecraft:overworld'
    if (String(level.getDimension()) !== wanted) {
        mc8TourMove(server, uuid, wanted === 'minecraft:overworld' ? mc8Tour.home : [0.5, 90, 0.5], wanted)
        return
    }
    if (goal.kind === 'kill') {
        let tally = (book.tally || {})[step.challenge.id + ' ' + goal.name] || {}
        let fresh = goal.each ? goal.mobs.filter(mob => (tally[mob] || 0) < goal.each) : goal.mobs
        if (missing > 0) mc8TourKill(server, uuid, goal, missing, fresh.length ? fresh : goal.mobs)
        return
    }
    if (goal.kind === 'ride') {
        mc8TourRide(uuid, goal, step)
        return
    }
    // Lo demás se provoca una vez y se espera a que la detección lo lea.
    if (step.acted) return
    step.acted = true
    if (goal.kind === 'event') {
        let real = mc8TourReal(server, player, goal)
        step.real = real
        mc8TourEvents(server, uuid, goal, real)
        return
    }
    if (goal.kind === 'stat') {
        let base = ((book.base || {})[step.challenge.id] || {})[goal.name] || 0
        mc8TourFake(uuid)[goal.stat] = goal.gain ? base + goal.count : Math.max(goal.count, base + 1)
        return
    }
    if (goal.kind === 'worn') {
        mc8TourFake(uuid).worn = mc8TourItems(step.challenge, Object.assign({}, goal, {distinct: true}))
            .map((entry, index) => ({id: entry.id, slot: 'ranura' + index}))
        return
    }
    if (goal.kind === 'build') {
        mc8TourBuild(uuid, goal)
        return
    }
    if (goal.kind === 'done') {
        mc8RunAs(server, uuid, 'advancement grant @s only ' + goal.advancement)
        return
    }
    let entries = mc8TourItems(step.challenge, goal)
    let base = ((book.base || {})[step.challenge.id] || {})[goal.name] || {}
    let row = 0
    for (let entry of entries) {
        let amount = goal.each || goal.count
        if (goal.kind === 'craft') {
            Item.of(entry.id).onCraftedBy(level, player, amount)
        } else if (goal.kind === 'hold') {
            let total = amount + (base[entry.key] || 0)
            mc8RunAs(server, uuid, 'give @s ' + entry.id + ' ' + total)
            mc8Tour.clean.push('execute as ' + uuid + ' run clear @s ' + entry.id + ' ' + total)
        } else {
            for (let copy = 0; copy < (goal.distinct ? 1 : goal.count); copy++) {
                let x = Math.floor(player.getX()) + 2 * (row % 4), z = Math.floor(player.getZ()) + 2 * Math.floor(row / 4)
                let spot = {id: entry.id, dim: wanted, x: x, y: Math.floor(player.getY()) + 10, z: z}
                let place = spot.x + ' ' + spot.y + ' ' + spot.z
                server.runCommandSilent('setblock ' + place + ' ' + spot.id)
                mc8Tour.clean.push('setblock ' + place + ' minecraft:air')
                mc8BookPlace(server.getPersistentData(), uuid, level, spot)
                row++
            }
        }
    }
}

// Retira lo que entregó o colocó el paso anterior y las lecturas sustituidas.
function mc8TourClean(server) {
    for (let text of mc8Tour.clean) server.runCommandSilent(text)
    mc8Tour.clean = []
    // Vuelve a las lecturas que había antes del paso.
    if (mc8Tour.fake) mc8Fake[mc8Tour.uuid] = Object.assign({}, mc8Tour.fake)
    else delete mc8Fake[mc8Tour.uuid]
}

function mc8TourFake(uuid) {
    if (!mc8Fake[uuid]) mc8Fake[uuid] = {}
    return mc8Fake[uuid]
}

// Hechos de un objetivo event: los necesarios para completarlo, con claves distintas cuando las exige.
function mc8TourEvents(server, uuid, goal, done) {
    let ids = (goal.ids || [goal.on === 'cast' ? mc8TourMagic() : 'minecraft:prueba']).filter(entry => entry.charAt(0) !== '^')
    if (!ids.length) ids = [goal.ids[0].substring(1).replace(/[^a-z0-9_:\/]/g, '') + 'prueba']
    // Sin variedad basta un hecho con la cantidad que falta.
    if (!goal.each && done < goal.count) {
        mc8BookEvent(server.getPersistentData(), uuid, {on: goal.on, id: ids[0], tags: goal.tag ? [goal.tag] : [], amount: goal.count - done,
            key: 'prueba', villager: 'prueba', profession: 'prueba'})
        return
    }
    for (let index = done; index < goal.count; index++) {
        let key = 'prueba-' + Date.now() + '-' + index
        mc8BookEvent(server.getPersistentData(), uuid, {on: goal.on, id: ids[index % ids.length], tags: goal.tag ? [goal.tag] : [],
            amount: goal.each || 1, key: key, villager: key, profession: key})
    }
}

// Minería, cosecha y cría pasan por el juego: hasta diez unidades, o todas las variedades pedidas. Devuelve cuántas provocó.
// Varias unidades de cada variedad, como en Brujería, se entregan simuladas.
function mc8TourReal(server, player, goal) {
    let groups = {mine: mc8MineralOf, harvest: mc8CropOf}[goal.on]
    if ((!groups && goal.on !== 'breed') || goal.each > 1) return 0
    let ids = goal.ids || ['minecraft:cow', 'minecraft:pig', 'minecraft:sheep', 'minecraft:chicken', 'minecraft:rabbit']
    // Con variedad, un bloque de cada grupo.
    if (goal.each && groups) ids = ids.filter((id, index) => ids.findIndex(other => groups[other] === groups[id]) === index)
    let amount = goal.each ? Math.min(goal.count, ids.length) : Math.min(10, goal.count)
    let level = player.getLevel()
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
    for (let index = 0; index < amount; index++) {
        let id = ids[index % ids.length]
        let x = Math.floor(player.getX()) + 3 * (index % 5), y = Math.floor(player.getY()) + 10, z = Math.floor(player.getZ()) + 3 * Math.floor(index / 5)
        let at = x + ' ' + y + ' ' + z
        if (goal.on === 'breed') {
            mc8TourBreed(server, player, level, id, [x + 0.5, y, z + 0.5])
            continue
        }
        server.runCommandSilent('setblock ' + at + ' ' + id)
        if (mc8Stems[id]) {
            server.runCommandSilent('setblock ' + (x + 1) + ' ' + y + ' ' + z + ' ' + mc8Stems[id] + '[facing=west]')
            mc8Tour.clean.push('setblock ' + (x + 1) + ' ' + y + ' ' + z + ' minecraft:air')
        } else if (goal.on === 'harvest') {
            server.runCommandSilent('setblock ' + at + ' ' + id + '[age=' + mc8Age(level.getBlock(x, y, z).getBlockState()).max + ']')
        }
        mc8Tour.clean.push('setblock ' + at + ' minecraft:air')
        player.gameMode.destroyBlock(new BlockPos(x, y, z))
    }
    return amount
}

// Dos animales criados por el jugador. La cría nace por el camino normal del juego y se retira enseguida.
function mc8TourBreed(server, player, level, id, at) {
    let type = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ENTITY_TYPE['get(net.minecraft.resources.ResourceLocation)'](
        Java.loadClass('net.minecraft.resources.ResourceLocation').parse(id))
    let parents = [type.create(level), type.create(level)]
    for (let parent of parents) {
        parent.setPos(at[0], at[1], at[2])
        parent.setInLove(player)
    }
    parents[0].spawnChildFromBreeding(level, parents[1])
    server.runCommandSilent('execute positioned ' + at.join(' ') + ' run kill @e[type=' + id + ',distance=..1]')
}

// Qué demuestra un paso: lo que pasó por el juego o lo que se entregó al motor.
function mc8TourProof(step) {
    let goal = step.goal
    if (!goal || goal.kind === 'hold') return '[REAL]'
    if (goal.kind === 'kill') return goal.holding || goal.village ? '[REAL con lectura simulada]' : '[REAL]'
    if (!step.real) return '[SIMULADO]'
    return step.real >= goal.count ? '[REAL]' : '[REAL ' + step.real + ', SIMULADO ' + (goal.count - step.real) + ']'
}

// Escoba simulada: avanza 390 bloques cada 200 ticks y cambia de bioma en cada paso.
function mc8TourRide(uuid, goal, step) {
    step.ride = (step.ride || 0) + 1
    mc8TourFake(uuid).ride = {type: goal.vehicles[0], dim: 'minecraft:overworld', x: step.ride * 390, z: 0,
        biome: 'minecraft:prueba_' + step.ride, tick: step.ride * 200}
}

// Aldea simulada: la primera lectura no tiene edificios; después aparecen los pedidos, con el jugador dentro y habitados.
function mc8TourBuild(uuid, goal) {
    let id = 'prueba-' + Date.now()
    let seen = false
    mc8TourFake(uuid).village = () => {
        let buildings = []
        for (let index = 0; seen && index < goal.count; index++) {
            buildings.push({key: id + ':' + index, type: (goal.types || ['house'])[0], here: true, occupied: !!goal.occupied})
        }
        seen = true
        return {id: id, buildings: buildings}
    }
}

// Huecos libres del inventario, sin armadura ni mano izquierda.
function mc8FreeSlots(player) {
    let inventory = player.getInventory(), free = 0
    for (let slot = 0; slot < 36; slot++) if (inventory.getItem(slot).isEmpty()) free++
    return free
}

function mc8StartTour(storage, now, text, uuid, player) {
    let words = text.trim().toUpperCase().split(/\s+/)
    let code = words[0]
    if (Object.keys(mc8Books).indexOf(code) < 0) return 'Libros disponibles: ' + Object.keys(mc8Books).join(', ')
    if (words[1] && words[1] !== 'A' && words[1] !== 'B') return 'Ruta desconocida: usa A o B'
    if (mc8Tour) return 'Ya hay una verificación en marcha'
    if (!player.isCreative()) return 'Ponte en creativo: /gamemode creative'
    if (String(player.getLevel().getDimension()) !== 'minecraft:overworld') return 'Empieza en el Overworld'
    let book = mc8ReadBooks(storage, uuid).books[code]
    if (!book) return 'Activa primero el libro: /mcdev libro ' + code
    if (mc8Books[code].singleRoute && !book.route) return 'Elige primero la ruta: /mcdev libro ' + code + ' A o /mcdev libro ' + code + ' B'
    let route = words[1] || book.route || 'A'
    if (book.route && route !== book.route) {
        return 'Elegiste la ruta ' + book.route + '. Para probar la ' + route + ': /mcdev reiniciar ' + code + ' y luego /mcdev libro ' + code + ' ' + route
    }
    let steps = mc8TourSteps(code, book, route)
    if (!steps.length) return 'El libro no tiene objetivos pendientes'
    // Entrega hasta ocho objetos distintos a la vez: lo que no cabe cae al suelo y no cuenta.
    if (steps.some(step => step.goal && step.goal.kind === 'hold') && mc8FreeSlots(player) < 10) {
        return 'Deja al menos 10 huecos libres en el inventario y repite la orden'
    }
    // En creativo no se rompen bloques con una espada en la mano.
    if (steps.some(step => step.goal && ['mine', 'harvest'].indexOf(step.goal.on) >= 0) && !player.getMainHandItem().isEmpty()) {
        return 'Vacía la mano principal y repite la orden'
    }
    let state = mc8ReadBooks(storage, uuid)
    state.books[code].tested = true
    mc8Save(storage, mc8BookKey(uuid), JSON.stringify(state))
    mc8Tour = {uuid: uuid, code: code, route: route, steps: steps, fake: mc8Fake[uuid] ? Object.assign({}, mc8Fake[uuid]) : null, total: steps.length, step: null, point: null, wait: 0, good: 0, bad: [], clean: [],
        home: [player.getX(), player.getY(), player.getZ()]}
    return 'Verificación de ' + steps.length + ' objetivos. El juego puede congelarse unos segundos. No te muevas.'
}

function mc8TourReport(player, text) {
    console.info('[Mistral Verificar] ' + text)
    player.tell('[Verificar] ' + text)
}

function mc8TourFail(player, reason) {
    let label = mc8Tour.step.challenge.name + ' · ' + mc8Tour.step.name
    mc8Tour.bad.push(label)
    mc8Tour.step = null
    mc8TourClean(mc8TourServer)
    mc8TourReport(player, '§c[FALLO]§r ' + label + ': ' + reason)
}

function mc8TourTick(server) {
    mc8TourServer = server
    let players = server.getPlayerList().getPlayers()
    let player = null
    for (let index = 0; index < players.size(); index++) {
        if (String(players.get(index).getUuid()) === mc8Tour.uuid) player = players.get(index)
    }
    if (!player) {
        mc8Tour = null
        return
    }
    let book = mc8ReadBooks(server.getPersistentData(), mc8Tour.uuid).books[mc8Tour.code]
    if (mc8Tour.step) {
        if (mc8TourDone(mc8Tour.step, book)) {
            mc8Tour.good++
            mc8TourReport(player, '§a[OK]§r ' + mc8Tour.step.challenge.name + ' · ' + mc8Tour.step.name + ' §7' + mc8TourProof(mc8Tour.step))
            mc8Tour.step = null
            mc8TourClean(server)
        } else if (++mc8Tour.wait > 12) {
            let goal = mc8Tour.step.goal
            mc8TourFail(player, goal ? 'quedó en ' + mc8Goal(book, mc8Tour.step.challenge, goal) + '/' + goal.count
                : 'no se detectó en ' + mc8Tour.point.join(' ') + ' · bioma ' + mc8Biome(player))
        } else if (mc8Tour.step.goal) {
            mc8TourGoal(server, player, mc8Tour.step, book)
        } else {
            mc8TourMove(server, mc8Tour.uuid, mc8Tour.point)
        }
        return
    }
    let step = mc8Tour.steps.shift()
    if (!step) {
        mc8TourMove(server, mc8Tour.uuid, mc8Tour.home)
        mc8TourReport(player, 'Terminado: ' + mc8Tour.good + ' de ' + mc8Tour.total + ' correctos. ' +
            (mc8Tour.bad.length ? 'Fallaron: ' + mc8Tour.bad.join('; ') : 'Sin fallos.'))
        for (let level of mc8Books[mc8Tour.code].levels) {
            for (let challenge of level.challenges) {
                if (challenge.pending) mc8TourReport(player, '§e[PENDIENTE]§r ' + challenge.name + ': ' + challenge.pending)
                for (let goal of challenge.goals || []) {
                    if (goal.pending && (!goal.route || goal.route === mc8Tour.route)) {
                        mc8TourReport(player, '§e[PENDIENTE]§r ' + challenge.name + ' · ' + goal.name + ': ' + goal.pending)
                    }
                    if (goal.afterLevel) {
                        mc8TourReport(player, '§e[MANUAL]§r ' + challenge.name + ' · ' + goal.name + ': solo cuenta tras cobrar el nivel ' + goal.afterLevel)
                    }
                }
            }
            for (let need of mc8MissingNeeds(mc8ReadBooks(server.getPersistentData(), mc8Tour.uuid), level, book)) {
                mc8TourReport(player, '§e[REQUISITO]§r El nivel ' + level.name + ' requiere ' + mc8NeedName(need, mc8Books[mc8Tour.code]) + ' para cobrar')
            }
        }
        mc8Tour = null
        return
    }
    mc8Tour.step = step
    mc8Tour.wait = 0
    try {
        if (step.goal) {
            mc8TourGoal(server, player, step, book)
            return
        }
        let seen = book.seen[step.challenge.id] || []
        let level = player.getLevel()
        let spot = step.biomes ? mc8TourBiome(player, level, step) : mc8TourPlace(player, level, step, seen)
        mc8Tour.point = [spot.getX() + 0.5, spot.getY(), spot.getZ() + 0.5]
        mc8TourMove(server, mc8Tour.uuid, mc8Tour.point)
    } catch (error) {
        mc8TourFail(player, String(error))
    }
}

// Borra el progreso propio de un libro de ensayo, también en FTB Quests. Hay que volver a activarlo.
function mc8ResetBook(storage, now, text, uuid, player) {
    let code = text.trim().toUpperCase()
    let state = mc8ReadBooks(storage, uuid)
    if (!state.books[code]) return 'No tienes activo ese libro'
    if (mc8Tour) return 'Espera a que termine la verificación'
    delete state.books[code]
    mc8Save(storage, mc8BookKey(uuid), JSON.stringify(state))
    if (mc8Books[code] && typeof FTBQuests !== 'undefined') {
        let data = FTBQuests.getServerDataFromPlayer(player)
        mc8Pages(mc8Books[code]).forEach(route => data.reset(mc8QuestId(mc8Books[code], 0, 0, 0xFFFF, route)))
    }
    return 'Libro ' + code + ' reiniciado. Vuelve a activarlo para empezar.'
}

ServerEvents.tick(event => {
    if (!mc8Tour || event.server.getTickCount() % 20 !== 15) return
    try {
        mc8TourTick(event.server)
    } catch (error) {
        mc8Tour = null
        mc8Report('Verificar', error)
    }
})
