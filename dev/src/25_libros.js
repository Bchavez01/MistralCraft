// Libros de maestría. Cada jugador tiene su propia clave. El progreso cuenta desde que activa el libro.
// Lo hecho en un nivel bloqueado queda registrado y su premio se libera al completar el nivel anterior (F4-D01 §2).
// Los datos de cada libro están en 25_catalogo_libros.js, 25_catalogo_mods.js y 25_catalogo_oficios.js.

// ID fijo de cada objeto en FTB Quests. dev/generar_libros.cjs escribe el libro con los mismos.
// Nivel 0: activación; desafío 1, elección de ruta. Un libro de ruta única tiene un capítulo por ruta, con los mismos
// datos y otro número de libro en la B. La elección está en el capítulo A y el B la enlaza.
// Nivel 5, desafío 15: maestría. Desafío 15: nivel completo. Tarea 0: la misión misma.
// Tarea 240: nivel anterior completo. Evita que FTB Quests muestre cobrado un premio todavía retenido.
function mc8QuestId(guide, level, challenge, task, route) {
    let hex = (number, size) => ('0000' + number.toString(16).toUpperCase()).slice(-size)
    return '4D43' + hex(guide.number + (guide.singleRoute && route === 'B' ? 0x80 : 0), 2) + hex(level, 2) + hex(challenge, 4) + hex(task, 4)
}

// Capítulos de un libro en FTB Quests: uno por ruta si hay que elegirla.
function mc8Pages(guide) {
    return guide.singleRoute ? ['A', 'B'] : ['']
}

// Objetivos con nombre, en el orden de sus tareas. Un desafío con repeat avanza por cantidad de lugares.
function mc8Goals(challenge) {
    return Object.keys(challenge.biomes || {}).concat(challenge.places || [], (challenge.goals || []).map(goal => goal.name))
}

// Objetivos comunes y los de la ruta dada, completos. Sin ruta, solo los comunes.
function mc8RouteDone(book, challenge, route) {
    let seen = book.seen[challenge.id] || []
    let goals = challenge.goals || []
    return mc8Goals(challenge).every(name => seen.indexOf(name) >= 0 || goals.some(g => g.name === name && g.route && g.route !== route))
}

// Con rutas basta completar una. En los libros de ruta única, book.route es la elegida al activar y la otra no cuenta.
// Lo cobrado sigue hecho.
function mc8Done(book, challenge) {
    if (book.receipts && book.receipts[challenge.id]) return true
    if (challenge.repeat) return (book.seen[challenge.id] || []).length >= challenge.repeat
    if (!(challenge.goals || []).some(goal => goal.route)) return mc8RouteDone(book, challenge, '')
    return (book.route ? [book.route] : ['A', 'B']).some(route => mc8RouteDone(book, challenge, route))
}

// Objetivo de la ruta descartada.
function mc8Closed(book, goal) {
    return !!goal && !!book.route && !!goal.route && goal.route !== book.route
}

// Hecho mágico de un mod ajeno a la ruta elegida: en Magia por Ars Nouveau no cuentan los hechizos de Iron's.
function mc8WrongMagic(code, book, mod) {
    let allowed = (mc8Books[code].magic || {})[book.route]
    return !!allowed && allowed.indexOf(mod) < 0
}

// Requisitos de otros libros que faltan para cobrar un nivel. | separa alternativas. 'A:MAG-II' solo vale en la ruta A:
// con la ruta elegida se devuelve nada más que el suyo.
function mc8MissingNeeds(state, level, book) {
    let missing = []
    for (let need of level.needs || []) {
        let options = need.split('|')
        let mine = options.filter(option => option.indexOf(':') < 0 || option.charAt(0) === book.route)
        let met = mine.some(option => {
            let id = option.split(':').pop()
            let other = state.books[id.split('-')[0]]
            return !!other && !!other.receipts[id + '-bono']
        })
        if (!met) missing.push((mine.length ? mine : options).join('|'))
    }
    return missing
}

function mc8NeedName(need, guide) {
    let options = need.split('|')
    return options.map(option => {
        let id = option.split(':').pop()
        let parts = id.split('-')
        return (mc8Books[parts[0]] ? mc8Books[parts[0]].name : parts[0]) + ' ' + parts[1] +
            (id === option || options.length === 1 ? '' : ' (' + guide.routes[option.charAt(0)] + ')')
    }).join(' o ')
}

function mc8RouteText(guide, book) {
    if (book.route) return 'Ruta elegida: ' + guide.routes[book.route] + '. La otra está bloqueada.'
    if (guide.singleRoute) return 'Falta elegir la ruta: ' + guide.routes.A + ' o ' + guide.routes.B
    return 'Rutas: A ' + guide.routes.A + ', B ' + guide.routes.B + '. Basta completar una en cada desafío.'
}

function mc8BookKey(uuid) {
    return 'mistral_viii_dev_libro_' + uuid
}

function mc8ReadBooks(storage, uuid) {
    let raw = mc8Load(storage, mc8BookKey(uuid))
    if (!raw) return {version: 1, books: {}}
    let state = JSON.parse(raw)
    if (state.version !== 1 || !state.books) throw Error('Libro DEV incompatible. Conservar para revisión.')
    return state
}

// Nombre para el estado. Los objetivos con cantidad muestran su avance.
function mc8GoalLabel(book, challenge, name) {
    // Con la ruta elegida sobra la letra.
    let shown = book.route ? name.replace(/^[AB] · /, '') : name
    if ((book.seen[challenge.id] || []).indexOf(name) >= 0) return '§a' + shown + '§r'
    let goal = (challenge.goals || []).filter(g => g.name === name)[0]
    return '§7' + shown + (goal && goal.count > 1 ? ' ' + mc8Goal(book, challenge, goal) + '/' + goal.count : '') +
        (goal && goal.pending ? ' §c(pendiente: ' + goal.pending + ')' : '') + '§r'
}

function mc8BookStatus(code, book, state) {
    let guide = mc8Books[code]
    let lines = ['Libro ' + guide.name]
    if (guide.routes) lines.push(mc8RouteText(guide, book))
    for (let level of guide.levels) {
        let missing = state ? mc8MissingNeeds(state, level, book) : []
        lines.push('§6Nivel ' + level.name + (book.receipts[code + '-' + level.name + '-bono'] ? ' · completo' : '') +
            (missing.length ? ' §c· requiere ' + missing.map(need => mc8NeedName(need, guide)).join(' y ') : '') + '§r')
        for (let challenge of level.challenges) {
            let seen = book.seen[challenge.id] || []
            let goal = challenge.repeat
                ? challenge.places[0] + ' ' + seen.length + '/' + challenge.repeat
                : mc8Goals(challenge).filter(name => !mc8Closed(book, (challenge.goals || []).filter(g => g.name === name)[0]))
                    .map(name => mc8GoalLabel(book, challenge, name)).join(', ')
            let mark = book.receipts[challenge.id] ? '§a[Hecho]§r ' : mc8Done(book, challenge) ? '§e[Premio pendiente]§r ' : '[ ] '
            lines.push(mark + challenge.name + ' · ' + goal + (challenge.pending ? ' §c' + challenge.pending + '§r' : ''))
        }
    }
    let cc = 0, pg = 0
    for (let id in book.receipts) {
        cc += book.receipts[id].ccSim
        pg += book.receipts[id].pgSim
    }
    lines.push('Ganado: ' + cc + ' CC y ' + pg + ' PG en este libro')
    return lines.join('\n')
}

// 'EXP' o, en los libros de ruta única, 'NOC B'. Activa el libro la primera vez. Después muestra el progreso.
// La ruta se elige al activar y no cambia sin reiniciar el libro.
function mc8OpenBook(storage, now, text, uuid, player) {
    let words = text.trim().toUpperCase().split(/\s+/)
    let code = words[0], route = words[1] || ''
    if (Object.keys(mc8Books).indexOf(code) < 0) return 'Libros disponibles: ' + Object.keys(mc8Books).join(', ')
    let guide = mc8Books[code]
    if (route && route !== 'A' && route !== 'B') return 'Ruta desconocida: usa A o B'
    let state = mc8ReadBooks(storage, uuid)
    let book = state.books[code]
    if (guide.singleRoute && !(book && book.route)) {
        if (!route) {
            return 'Elige una ruta. No podrás cambiarla después:\n/mcdev libro ' + code + ' A · ' + guide.routes.A +
                '\n/mcdev libro ' + code + ' B · ' + guide.routes.B
        }
        if (book) {
            // Libro activado antes de que la ruta se eligiera al activar.
            book.route = route
            mc8Save(storage, mc8BookKey(uuid), JSON.stringify(state))
            return 'Ruta elegida.\n' + mc8BookStatus(code, book, state)
        }
    }
    if (book) {
        return (guide.singleRoute && route && route !== book.route ? '§cYa elegiste otra ruta en este libro.§r\n' : '') +
            mc8BookStatus(code, book, state)
    }
    book = state.books[code] = {at: now, seen: {}, receipts: {}}
    if (guide.singleRoute) book.route = route
    mc8StartGoals(player, code, book)
    mc8Save(storage, mc8BookKey(uuid), JSON.stringify(state))
    return 'Libro activado.\n' + mc8BookStatus(code, book, state)
}

// Lugares que todavía le sirven al jugador. Evita buscar estructuras sin motivo.
function mc8NeededPlaces(state) {
    let names = []
    for (let code in state.books) {
        if (!mc8Books[code]) continue
        for (let level of mc8Books[code].levels) {
            for (let challenge of level.challenges) {
                let seen = state.books[code].seen[challenge.id] || []
                if (mc8Done(state.books[code], challenge)) continue
                for (let name of challenge.places || []) {
                    if (seen.indexOf(name) < 0 && names.indexOf(name) < 0) names.push(name)
                }
            }
        }
    }
    return names
}

// Anota en el desafío lo que aporta el sitio actual. Devuelve los objetivos nuevos.
function mc8Discover(book, challenge, place) {
    if (mc8Done(book, challenge)) return []
    let seen = book.seen[challenge.id] || []
    let found = []
    for (let name of Object.keys(challenge.biomes || {})) {
        if (challenge.biomes[name].some(id => 'minecraft:' + id === place.biome)) found.push(name)
    }
    for (let name of challenge.places || []) {
        // Con repeat se guarda el origen: volver al mismo lugar no suma.
        if (place.places[name]) found.push(challenge.repeat ? place.places[name] : name)
    }
    for (let goal of challenge.goals || []) {
        if (!mc8Closed(book, goal) && mc8Goal(book, challenge, goal) >= goal.count) found.push(goal.name)
    }
    found = found.filter(name => seen.indexOf(name) < 0)
    if (found.length) book.seen[challenge.id] = seen.concat(found)
    return found
}

// Libera los premios en orden de nivel. Se detiene en el primer nivel incompleto o con requisitos de otros libros.
function mc8Award(code, book, now, state) {
    let guide = mc8Books[code]
    let rewards = []
    let give = (id, name, prize, level) => {
        if (book.receipts[id]) return
        book.receipts[id] = {at: now, ccSim: prize.cc, pgSim: prize.pg, type: 'simulated'}
        rewards.push({id: id, name: name, cc: prize.cc, pg: prize.pg, level: level})
    }
    for (let level of guide.levels) {
        if (mc8MissingNeeds(state, level, book).length) return rewards
        for (let challenge of level.challenges) {
            if (mc8Done(book, challenge)) give(challenge.id, challenge.name, challenge, false)
        }
        if (!level.challenges.every(c => book.receipts[c.id])) return rewards
        give(code + '-' + level.name + '-bono', guide.name + ' · Nivel ' + level.name, level.bonus, true)
    }
    give(code + '-bono', guide.name + ' · Maestría completa', guide.mastery, true)
    return rewards
}

// Lo que falta para cobrar un desafío ya hecho: el nivel anterior o, si está completo, el nivel de otro libro.
function mc8WaitsFor(code, book, state, challenge) {
    let guide = mc8Books[code]
    let depth = guide.levels.findIndex(level => level.challenges.some(c => c.id === challenge.id))
    if (depth && !book.receipts[code + '-' + guide.levels[depth - 1].name + '-bono']) return 'el nivel anterior'
    return mc8MissingNeeds(state, guide.levels[depth], book).map(need => mc8NeedName(need, guide)).join(' y ') || 'el nivel anterior'
}

// place: {biome, places: {nombre: origen}}. Devuelve objetivos nuevos, premios y desafíos con premio pendiente.
function mc8BookVisit(storage, now, uuid, state, place) {
    let news = {found: [], rewards: [], waiting: []}
    for (let code in state.books) {
        let guide = mc8Books[code]
        let book = state.books[code]
        if (!guide) continue
        let finished = []
        for (let level of guide.levels) {
            for (let challenge of level.challenges) {
                let found = mc8Discover(book, challenge, place)
                for (let name of found) news.found.push(challenge.id + ' ' + name)
                if (found.length && mc8Done(book, challenge)) finished.push(challenge)
            }
        }
        // Un libro pasado por el verificador es de prueba: sus premios no entran al monedero.
        for (let reward of mc8Award(code, book, now, state)) {
            reward.paid = !book.tested && mc8Credit(storage, uuid, reward.id, reward.cc, reward.pg)
            news.rewards.push(reward)
        }
        for (let challenge of finished) {
            if (!book.receipts[challenge.id]) news.waiting.push(challenge.name + '. Recibirás el premio al completar ' + mc8WaitsFor(code, book, state, challenge) + '.')
        }
    }
    if (news.found.length || news.rewards.length) mc8Save(storage, mc8BookKey(uuid), JSON.stringify(state))
    return news
}

// Avance parcial de una tarea con cantidad. Si FTB Quests no conoce el total, espera a completarla.
function mc8SyncGoal(player, data, id, value, goal) {
    if (!value || data.isCompleted(id)) return
    let total = Number(FTBQuests.getObject(player.getLevel(), id).getMaxProgress())
    let target = value >= goal.count ? total : total === goal.count ? value : 0
    let missing = target - Number(data.getTaskProgress(id))
    if (missing > 0) data.addProgress(id, missing)
}

// Copia a FTB Quests lo que el motor ya acreditó. El libro muestra el avance y no decide premios.
function mc8SyncBook(player, state) {
    if (typeof FTBQuests === 'undefined') return
    let data = FTBQuests.getServerDataFromPlayer(player)
    let mark = id => {
        if (!data.isCompleted(id)) data.addProgress(id, 1)
    }
    for (let code in state.books) {
        let guide = mc8Books[code]
        let book = state.books[code]
        if (!guide) continue
        // Un libro sin ruta elegida aún no tiene capítulo propio.
        if (guide.singleRoute && !book.route) continue
        if (guide.singleRoute) mark(mc8QuestId(guide, 0, 1, 1))
        mark(mc8QuestId(guide, 0, 0, 1, book.route))
        for (let depth = 0; depth < guide.levels.length; depth++) {
            let level = guide.levels[depth]
            let released = depth && book.receipts[code + '-' + guide.levels[depth - 1].name + '-bono']
            let allowed = level.needs && !mc8MissingNeeds(state, level, book).length
            for (let index = 0; index < level.challenges.length; index++) {
                let challenge = level.challenges[index]
                let seen = book.seen[challenge.id] || []
                // Al completar el desafío, las tareas de la otra ruta también se marcan para cerrar la misión.
                let done = !challenge.repeat && mc8Done(book, challenge)
                // Con repeat avanza por cantidad. Los demás objetivos, cada uno en su tarea.
                let names = challenge.repeat ? seen : mc8Goals(challenge)
                for (let goal = 0; goal < names.length; goal++) {
                    let id = mc8QuestId(guide, depth + 1, index + 1, goal + 1, book.route)
                    let counted = (challenge.goals || []).filter(g => g.name === names[goal])[0]
                    if (mc8Closed(book, counted)) continue
                    if (counted) mc8SyncGoal(player, data, id, done ? counted.count : mc8Goal(book, challenge, counted), counted)
                    else if (done) mark(id)
                    else if (seen.indexOf(names[goal]) >= 0) mark(id)
                }
                if (released) mark(mc8QuestId(guide, depth + 1, index + 1, 240, book.route))
                if (allowed) mark(mc8QuestId(guide, depth + 1, index + 1, 241, book.route))
            }
            if (book.receipts[code + '-' + level.name + '-bono']) mark(mc8QuestId(guide, depth + 1, 15, 1, book.route))
        }
        if (book.receipts[code + '-bono']) mark(mc8QuestId(guide, 5, 15, 1, book.route))
    }
}

// Estructura natural ocupada: dimensión y chunk de origen. Vacío si el jugador no pisa ninguna de las pedidas.
// Firmas explícitas: Rhino considera ambiguas las variantes TagKey, HolderSet y Structure.
function mc8FindPlace(player, level, manager, ids) {
    let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
    let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
    let find = 'getStructureWithPieceAt(net.minecraft.core.BlockPos,'
    for (let id of ids) {
        let start = null
        if (id.charAt(0) === '#') {
            let tag = Java.loadClass('net.minecraft.tags.TagKey').create(Registries.STRUCTURE, ResourceLocation.parse(id.substring(1)))
            start = manager[find + 'net.minecraft.tags.TagKey)'](player.blockPosition(), tag)
        } else {
            let registry = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
            let structure = registry['get(net.minecraft.resources.ResourceLocation)'](ResourceLocation.parse(id))
            if (!structure) throw Error('No existe la estructura ' + id)
            start = manager[find + 'net.minecraft.world.level.levelgen.structure.Structure)'](player.blockPosition(), structure)
        }
        if (!start.isValid()) continue
        let origin = start.getChunkPos()
        // KubeJS tapa level.dimension() con su propiedad dimension.
        return String(level.getDimension()) + ':' + origin.x + ':' + origin.z
    }
    return ''
}

function mc8PlacesAt(player, names) {
    let places = {}
    if (!names.length) return places
    let level = player.getLevel()
    let manager = level.structureManager()
    if (!manager.hasAnyStructureAt(player.blockPosition())) return places
    for (let name of names) {
        try {
            places[name] = mc8FindPlace(player, level, manager, mc8Places[name])
        } catch (error) {
            mc8Report('Libros', 'Falló la detección de ' + name + ': ' + error)
        }
    }
    return places
}

function mc8BooksTick(server, refresh, sample) {
    let storage = server.getPersistentData()
    let players = server.getPlayerList().getPlayers()
    for (let index = 0; index < players.size(); index++) {
        let player = players.get(index)
        if (player.isSpectator()) continue
        let uuid = String(player.getUuid())
        try {
            let state = mc8ReadBooks(storage, uuid)
            if (!Object.keys(state.books).length) continue
            let moved = !!mc8Pending[uuid]
            delete mc8Pending[uuid]
            // Las lecturas de los mods se comparten entre libros en cada repaso.
            let cache = {}
            for (let code in state.books) {
                if (sample && mc8Books[code] && mc8SampleGoals(player, code, state.books[code], cache)) moved = true
            }
            if (moved) mc8Save(storage, mc8BookKey(uuid), JSON.stringify(state))
            let place = {biome: mc8Biome(player), places: mc8PlacesAt(player, mc8NeededPlaces(state))}
            let news = mc8BookVisit(storage, Date.now(), uuid, state, place)
            let name = String(player.getGameProfile().getName())
            for (let found of news.found) console.info('[Mistral Libros] ' + name + ' · ' + found + ' · ' + place.biome)
            for (let reward of news.rewards) {
                player.tell('§a[Completado] §f' + reward.name + ': ' + reward.cc + ' CC y ' + reward.pg + ' PG' + (reward.paid ? ' · en tu monedero' : ' (no suma al monedero)'))
                if (reward.level) server.tell('§6[MistralCraft] §a' + name + '§f completó ' + reward.name)
            }
            for (let waiting of news.waiting) {
                player.tell('§e[Hecho] §f' + waiting)
            }
            if (refresh || moved || news.found.length || news.rewards.length) {
                mc8SyncBook(player, state)
                player.refreshTabListName()
            }
        } catch (error) {
            mc8Report('Libros', uuid + ': ' + error)
        }
    }
}

ServerEvents.tick(event => {
    let tick = event.server.getTickCount()
    if (tick % 20 === 7) {
        try { mc8ContractVisits(event.server) } catch (error) { mc8Report('Contratos',error) }
    }
    if (tick % 10 === 0) {
        try {
            mc8RaceTick(event.server)
        } catch (error) {
            mc8Report('CTR-01', error)
        }
    }
    let players = event.server.getPlayerList().getPlayers()
    for (let index = 0; index < players.size(); index++) {
        try {
            mc8CutterTick(players.get(index))
        } catch (error) {
            mc8Report('Libros', 'Falló el cortapiedras: ' + error)
        }
        try {
            mc8AnvilTick(players.get(index))
        } catch (error) {
            mc8Report('Libros', 'Falló el Arcane Anvil: ' + error)
        }
        try {
            mc8TrimTick(players.get(index))
        } catch (error) {
            mc8Report('Libros', 'Falló la mesa de herrería: ' + error)
        }
    }
    // Cada 5 s se repasa el libro visible: cubre reconexiones y recargas de FTB Quests.
    if (tick % 20 === 5) mc8BooksTick(event.server, tick % 100 === 5, tick % 40 === 5)
})

function mc8BindBook(code) {
    let guide = mc8Books[code]
    mc8Pages(guide).forEach(route => {
        FTBQuestsEvents.completed(mc8QuestId(guide, 0, 0, 0, route), event => {
            let player = event.getPlayer()
            if (!player) return
            let storage = player.getServer().getPersistentData()
            let uuid = String(player.getUuid())
            let book = mc8ReadBooks(storage, uuid).books[code]
            if (book && (!guide.singleRoute || book.route)) {
                if (guide.singleRoute && book.route !== route) player.tell('§c[MistralCraft] Ya elegiste ' + guide.routes[book.route] + '. Esta ruta no cuenta.')
                return
            }
            mc8OpenBook(storage, Date.now(), code + ' ' + route, uuid, player)
            player.tell('§6[MistralCraft] §fLibro activado: §e' + guide.name + (route ? ' · ' + guide.routes[route] : ''))
        })
    })
}

// Total de cada tarea con cantidad, para que el libro muestre 12/32. Se aplica al cargar las misiones.
function mc8BindTotal(id, total) {
    FTBQuestsEvents.customTask(id, event => event.setMaxProgress(total))
}

function mc8BindTotals(code) {
    let guide = mc8Books[code]
    for (let depth = 0; depth < guide.levels.length; depth++) {
        let challenges = guide.levels[depth].challenges
        for (let index = 0; index < challenges.length; index++) {
            let names = mc8Goals(challenges[index])
            for (let goal of challenges[index].goals || []) {
                if (goal.count <= 1) continue
                for (let route of mc8Pages(guide)) {
                    if (route && goal.route && goal.route !== route) continue
                    mc8BindTotal(mc8QuestId(guide, depth + 1, index + 1, names.indexOf(goal.name) + 1, route), goal.count)
                }
            }
        }
    }
}

if (typeof FTBQuestsEvents !== 'undefined') {
    Object.keys(mc8Books).forEach(mc8BindBook)
    Object.keys(mc8Books).forEach(mc8BindTotals)
}
