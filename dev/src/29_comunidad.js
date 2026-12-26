// Comunidad: rankings, perfiles, tablón de contratos con votación y mercado (pedido del fundador del 24 de diciembre de 2026).
// El servidor escribe web/comunidad.json cada minuto; las páginas contratos, rankings, jugadores y mercado lo leen.
// servidor_web/servidor.py también lo lee para saber qué contratos aceptan votos y cuándo empezó cada publicación.
// Se publican nick, skin, PG, maestrías, estadísticas de Minecraft, contratos y ofertas. Nunca UUID, CC del monedero,
// posiciones ni dimensión. Las ofertas se publican con comandos en el juego. Los votos de contratos se reciben en la
// página (servidor_web/servidor.py, un voto por IP): aquí solo se lista qué contratos pueden votarse.
let mc8CommunityFile = 'web/comunidad.json'
let mc8ProfilesKey = 'mistral_viii_dev_perfiles'
let mc8MarketKey = 'mistral_viii_dev_mercado'
let mc8CommunityWrites = 0
let mc8CommunityError = ''
let mc8CommunityFailed = {}
let mc8CommunityDirty = false

function mc8CommunityReport(where, error) {
    if (mc8CommunityFailed[where]) return
    mc8CommunityFailed[where] = true
    mc8Report('Comunidad', where + ': ' + error)
}

function mc8ReadJson(storage, key, empty) {
    let raw = mc8Load(storage, key)
    return raw ? JSON.parse(raw) : empty
}

// ---------- Estadísticas de Minecraft ----------
// Se leen del contador del servidor (PlayerList.getPlayerStats): KubeJS cambia player.getStats() por su propio objeto.
// Recorrer un tipo de estadística solo pasa por las que existen en memoria, las de los jugadores cargados.
let mc8StatKitCache = null
let mc8ItemKinds = {}
let mc8BossIds = mc8Bosses.concat(['cataclysm:ignis', 'cataclysm:ancient_remnant', 'cataclysm:netherite_monstrosity',
    'cataclysm:ender_guardian', 'cataclysm:the_harbinger', 'cataclysm:the_leviathan', 'cataclysm:maledictus', 'cataclysm:scylla'])

function mc8StatKit() {
    if (mc8StatKitCache) return mc8StatKitCache
    let Stats = Java.loadClass('net.minecraft.stats.Stats')
    let registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
    let location = Java.loadClass('net.minecraft.resources.ResourceLocation')
    let bosses = []
    for (let id of mc8BossIds) {
        try {
            let found = registries.ENTITY_TYPE.getOptional(location.parse(id))
            if (found.isPresent()) bosses.push(found.get())
        } catch (error) {
            // Un jefe de un mod que no está: no cuenta.
        }
    }
    let travel = ['WALK_ONE_CM', 'CROUCH_ONE_CM', 'SPRINT_ONE_CM', 'WALK_ON_WATER_ONE_CM', 'WALK_UNDER_WATER_ONE_CM', 'SWIM_ONE_CM',
        'CLIMB_ONE_CM', 'FLY_ONE_CM', 'MINECART_ONE_CM', 'BOAT_ONE_CM', 'PIG_ONE_CM', 'HORSE_ONE_CM', 'AVIATE_ONE_CM', 'STRIDER_ONE_CM']
    mc8StatKitCache = {Stats: Stats, bosses: bosses, travel: travel.filter(name => Stats[name]),
        BlockItem: Java.loadClass('net.minecraft.world.item.BlockItem'),
        food: Java.loadClass('net.minecraft.core.component.DataComponents').FOOD}
    return mc8StatKitCache
}

// 'block', 'food' u 'otro', una vez por objeto.
function mc8ItemKind(kit, item) {
    let key = String(item.getDescriptionId())
    if (!mc8ItemKinds[key]) {
        let kind = 'otro'
        try {
            if (item instanceof kit.BlockItem) kind = 'block'
            else if (item.components().has(kit.food)) kind = 'food'
        } catch (error) {
            kind = 'otro'
        }
        mc8ItemKinds[key] = kind
    }
    return mc8ItemKinds[key]
}

function mc8PlayerStats(server, player) {
    let kit = mc8StatKit()
    let Stats = kit.Stats
    let counter = server.getPlayerList().getPlayerStats(player)
    let value = stat => Number(counter['getValue(net.minecraft.stats.Stat)'](stat))
    let custom = name => value(Stats.CUSTOM.get(Stats[name]))
    let cm = 0
    for (let name of kit.travel) cm += custom(name)
    let mined = 0
    let all = Stats.BLOCK_MINED.iterator()
    while (all.hasNext()) mined += value(all.next())
    let placed = 0, eaten = 0
    let used = Stats.ITEM_USED.iterator()
    while (used.hasNext()) {
        let stat = used.next()
        let kind = mc8ItemKind(kit, stat.getValue())
        if (kind === 'block') placed += value(stat)
        else if (kind === 'food') eaten += value(stat)
    }
    let bosses = 0
    for (let type of kit.bosses) bosses += value(Stats.ENTITY_KILLED.get(type))
    return {horas: mc8Round(custom('PLAY_TIME') / 72000, 1), muertes: custom('DEATHS'), bajas: custom('MOB_KILLS'),
        km: mc8Round(cm / 100000, 1), minados: mined, colocados: placed, comidos: eaten, jefes: bosses}
}

// ---------- Perfiles ----------
// Un registro por UUID con nick, skin, última conexión y la última foto de sus estadísticas. Permite mostrar a quien no
// está conectado.
function mc8ReadProfiles(storage) {
    return mc8ReadJson(storage, mc8ProfilesKey, {})
}

function mc8ProfileUpdate(server, player, now, withStats) {
    let storage = server.getPersistentData()
    let uuid = String(player.getUuid())
    let profiles = mc8ReadProfiles(storage)
    let profile = profiles[uuid] || {}
    profile.nombre = String(player.getGameProfile().getName())
    let skin = mc8SkinHash(player)
    if (skin) {
        profile.skin = skin
        profile.fino = mc8SkinSlim(player)
    }
    profile.visto = now
    if (!profile.desde) profile.desde = now
    if (withStats) {
        try {
            profile.stats = mc8PlayerStats(server, player)
        } catch (error) {
            mc8CommunityReport('estadísticas', error)
        }
    }
    profiles[uuid] = profile
    mc8Save(storage, mc8ProfilesKey, JSON.stringify(profiles))
    return profile
}

// Jugadores de antes de la página (pedido del fundador del 25 de diciembre de 2026: el ranking muestra a todos los que han
// jugado). Los que tienen monedero o libro en los datos del mundo y aún no tienen perfil reciben uno con su nick de la caché
// de perfiles del servidor. Sus estadísticas llegan la próxima vez que entren. Se revisa cada 10 minutos.
let mc8BackfillAt = 0
let mc8PlayerKey = /^mistral_viii_dev_(?:monedero|libro)_([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/

function mc8ProfileBackfill(server, now) {
    if (mc8BackfillAt && now - mc8BackfillAt < 600000) return 0
    mc8BackfillAt = now
    let storage = server.getPersistentData()
    let profiles = mc8ReadProfiles(storage)
    let missing = {}
    let keys = storage.getAllKeys().iterator()
    while (keys.hasNext()) {
        let found = mc8PlayerKey.exec(String(keys.next()))
        if (found && !profiles[found[1]]) missing[found[1]] = true
    }
    let UUID = Java.loadClass('java.util.UUID')
    let cache = server.getProfileCache()
    let added = 0
    for (let uuid in missing) {
        let cached = cache.get(UUID.fromString(uuid))
        if (!cached.isPresent()) continue
        profiles[uuid] = {nombre: String(cached.get().getName())}
        added++
    }
    if (added) mc8Save(storage, mc8ProfilesKey, JSON.stringify(profiles))
    return added
}

let mc8ProfileTurn = 0
function mc8ProfileTick(server, now) {
    let players = server.getPlayerList().getPlayers()
    if (!players.size()) return
    mc8ProfileTurn = (mc8ProfileTurn + 1) % players.size()
    let player = players.get(mc8ProfileTurn)
    if (mc8ServerPlayer(player)) mc8ProfileUpdate(server, player, now, true)
}

// ---------- Libros: resumen por jugador ----------
let mc8AchievementNames = null
let mc8BookSummaries = {}
let mc8TotalChallenges = 0

function mc8Achievements() {
    if (mc8AchievementNames) return mc8AchievementNames
    mc8AchievementNames = {}
    mc8TotalChallenges = 0
    for (let code in mc8Books) {
        let guide = mc8Books[code]
        for (let level of guide.levels) {
            for (let challenge of level.challenges) {
                mc8AchievementNames[challenge.id] = {texto: challenge.name, libro: code, tipo: 'desafio'}
                mc8TotalChallenges++
            }
            mc8AchievementNames[code + '-' + level.name + '-bono'] = {texto: guide.name + ' · Nivel ' + level.name, libro: code, tipo: 'nivel'}
        }
        mc8AchievementNames[code + '-bono'] = {texto: 'Maestría completa: ' + guide.name, libro: code, tipo: 'maestria'}
    }
    return mc8AchievementNames
}

function mc8BookSummary(storage, uuid) {
    let names = mc8Achievements()
    let raw = String(storage.getString(mc8BookKey(uuid)))
    let cached = mc8BookSummaries[uuid]
    if (cached && cached.raw === raw) return cached.summary
    let summary = {libros: {}, desafios: 0, maestrias: 0, logros: []}
    if (raw) {
        let state = mc8ReadBooks(storage, uuid)
        for (let code in state.books) {
            let guide = mc8Books[code]
            if (!guide) continue
            let book = state.books[code]
            let done = 0, levels = 0
            for (let level of guide.levels) {
                for (let challenge of level.challenges) if (book.receipts[challenge.id]) done++
                if (book.receipts[code + '-' + level.name + '-bono']) levels++
            }
            let mastery = !!book.receipts[code + '-bono']
            summary.libros[code] = {ruta: book.route || '', niveles: levels, desafios: done, maestria: mastery}
            summary.desafios += done
            if (mastery) summary.maestrias++
            for (let id in book.receipts) {
                let name = names[id]
                if (name) summary.logros.push({texto: name.texto, libro: name.libro, tipo: name.tipo, at: book.receipts[id].at})
            }
        }
    }
    summary.logros.sort((a, b) => b.at - a.at)
    summary.logros = summary.logros.slice(0, 10)
    mc8BookSummaries[uuid] = {raw: raw, summary: summary}
    return summary
}

// ---------- Contratos ----------
let mc8MotorCache = {}

// Estado de cada motor de contratos, releído solo cuando cambió. MAG-I-04 es un ensayo del libro de Magia.
function mc8ContractStates(storage) {
    let list = [{id: 'CTR-15', key: 'mistral_viii_dev_v1', motor: mc8Motor}]
    for (let lab in mc8Labs) if (lab !== 'MAG-I-04') list.push({id: lab, key: 'mistral_viii_dev_' + lab, motor: mc8Labs[lab]})
    let states = []
    for (let entry of list) {
        let raw = String(storage.getString(entry.key))
        let cached = mc8MotorCache[entry.key]
        if (!cached || cached.raw !== raw) {
            cached = {raw: raw, state: raw ? entry.motor.read(storage) : null}
            mc8MotorCache[entry.key] = cached
        }
        states.push({id: entry.id, state: cached.state})
    }
    return states
}

// Tipo de lo que pide el contrato, para el icono de la página. Los cinco del laboratorio inicial no lo traen.
function mc8ContractSignal(rule) {
    if (!rule) return ''
    if (rule.signal) return rule.signal
    return {'CTR-01': 'biome', 'CTR-12': 'kill', 'CTR-15': 'boss', 'CTR-21': 'craft', 'CTR-52': 'work'}[rule.id] || ''
}

// Contratos que un administrador puede publicar hoy: habilitados, sin uno en curso del mismo tipo y con cupo en el capítulo.
function mc8ContractBoard(storage, now, nameOf) {
    let states = mc8ContractStates(storage)
    let byTemplate = {}
    for (let entry of states) byTemplate[entry.id] = entry.state
    let active = [], history = []
    let wins = {}
    for (let entry of states) {
        let state = entry.state
        if (!state) continue
        for (let pid in state.publications) {
            let pub = state.publications[pid]
            if (!pub.wallet) continue
            let card = mc8Cards[pub.rule.id] || {}
            let winners = []
            for (let uuid in pub.receipts) {
                let receipt = pub.receipts[uuid]
                winners.push({nombre: nameOf(uuid), cc: receipt.ccSim, pg: receipt.pgSim})
                if (!wins[uuid]) wins[uuid] = []
                wins[uuid].push({texto: card.name || pub.rule.id, tipo: 'contrato', at: receipt.at || pub.closedAt || pub.startsAt})
            }
            winners.sort((a, b) => b.pg - a.pg || b.cc - a.cc)
            let running = state.active === pid && pub.status === 'active' && (pub.endsAt === null || now < pub.endsAt)
            if (running) {
                let rule = pub.rule
                let item = {ctr: rule.id, senal: mc8ContractSignal(rule), nombre: card.name || rule.id, objetivo: card.goal || '', premio: card.reward || '',
                    modo: card.mode || '', condiciones: card.conditions || '', inicio: pub.startsAt, fin: pub.endsAt,
                    activar: !rule.auto && rule.kind !== 'obra', postular: rule.kind === 'obra', publicacion: pub.id,
                    participantes: Object.keys(pub.participants).length, ganadores: winners}
                if (rule.biome) item.bioma = rule.biome
                if (rule.point) item.destino = rule.point
                if (rule.kind === 'global' || rule.id === 'CTR-12') item.avance = {hecho: pub.total || 0, meta: rule.goal}
                else if (rule.kind === 'ranking' || rule.id === 'CTR-01') item.avance = {hecho: winners.length, meta: rule.winners}
                active.push(item)
            } else if (pub.closedAt) {
                history.push({ctr: pub.rule.id, nombre: card.name || pub.rule.id, estado: pub.status, cerrado: pub.closedAt,
                    inicio: pub.startsAt, ganadores: winners})
            }
        }
    }
    active.sort((a, b) => (a.fin === null ? Infinity : a.fin) - (b.fin === null ? Infinity : b.fin))
    history.sort((a, b) => b.cerrado - a.cerrado)
    let running = {}
    for (let item of active) running[item.ctr] = true
    let open = []
    for (let id in mc8Cards) {
        if (running[id] || mc8CardCheck(id) !== 'Disponible en DEV') continue
        let rule = mc8Catalog[id]
        let state = byTemplate[id]
        if (rule && rule.limit && state && state.sequence >= rule.limit) continue
        let card = mc8Cards[id]
        open.push({ctr: id, senal: mc8ContractSignal(rule), nombre: card.name, objetivo: card.goal, premio: card.reward, condiciones: card.conditions,
            horas: card.hours, modo: card.mode, capitulo: card.chapter})
    }
    return {activos: active, votables: open, historial: history.slice(0, 30), wins: wins}
}

// ---------- Mercado ----------
// Ofertas de jugadores: se publican con /mcdev mercado y duran 7 días. El pago se hace en el juego; para pagar CC se
// entregan fichas del casino, que quien las recibe cobra con /mcdev cobrar.
let mc8MarketKinds = {VENDO: 'venta', COMPRO: 'compra', SERVICIO: 'servicio', ENCARGO: 'encargo'}
let mc8MarketRules = {max: 5, days: 7, minText: 3, maxText: 120, maxPrice: 100000000, wait: 20000}

function mc8ReadMarket(storage, now) {
    let market = mc8ReadJson(storage, mc8MarketKey, {seq: 0, ofertas: []})
    market.ofertas = market.ofertas.filter(offer => offer.hasta > now)
    return market
}

function mc8MarketText(text) {
    return text.replace(/§./g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
}

function mc8Market(storage, now, text, uuid, player) {
    let words = text.trim().split(/\s+/)
    let verb = (words[0] || '').toUpperCase()
    let market = mc8ReadMarket(storage, now)
    let mine = market.ofertas.filter(offer => offer.uuid === uuid)
    let usage = 'Uso: /mcdev mercado vendo|compro|servicio|encargo <precio en CC> <descripción> · /mcdev mercado quitar <n> · /mcdev mercado mias'
    if (verb === 'MIAS' || verb === 'MÍAS') {
        if (!mine.length) return 'No tienes ofertas publicadas. ' + usage
        return 'Tus ofertas:\n' + mine.map(offer => '#' + offer.id + ' ' + offer.tipo + ' · ' + offer.precio + ' CC · ' + offer.texto).join('\n')
    }
    if (verb === 'QUITAR') {
        let id = Number(String(words[1] || '').replace('#', ''))
        let offer = market.ofertas.filter(entry => entry.id === id)[0]
        if (!offer) return 'No existe la oferta #' + (words[1] || '') + '. Mira las tuyas con /mcdev mercado mias.'
        let admin = player.hasPermissions(2)
        if (offer.uuid !== uuid && !admin) return 'Solo puedes quitar tus propias ofertas.'
        market.ofertas = market.ofertas.filter(entry => entry.id !== id)
        mc8Save(storage, mc8MarketKey, JSON.stringify(market))
        mc8CommunityDirty = true
        if (offer.uuid !== uuid) console.info('[Mistral Mercado] ' + String(player.getGameProfile().getName()) + ' quitó la oferta #' + id + ' de ' + offer.nombre)
        return 'Quitaste la oferta #' + id + '.'
    }
    let kind = mc8MarketKinds[verb]
    if (!kind) return usage
    let price = Number(String(words[1] || '').replace(/\./g, ''))
    if (!/^\d[\d.]*$/.test(words[1] || '') || !Number.isSafeInteger(price) || price > mc8MarketRules.maxPrice) {
        return 'Escribe el precio en CC como número entero (0 si es a convenir). ' + usage
    }
    let description = mc8MarketText(words.slice(2).join(' '))
    if (description.length < mc8MarketRules.minText) return 'Falta la descripción. ' + usage
    if (description.length > mc8MarketRules.maxText) return 'La descripción puede tener hasta ' + mc8MarketRules.maxText + ' letras.'
    if (mine.length >= mc8MarketRules.max) return 'Ya tienes ' + mc8MarketRules.max + ' ofertas. Quita una con /mcdev mercado quitar <n>.'
    let last = mine.reduce((max, offer) => Math.max(max, offer.desde), 0)
    if (now - last < mc8MarketRules.wait) return 'Espera unos segundos antes de publicar otra oferta.'
    let offer = {id: ++market.seq, uuid: uuid, nombre: String(player.getGameProfile().getName()), tipo: kind, precio: price,
        texto: description, desde: now, hasta: now + mc8MarketRules.days * 86400000}
    market.ofertas.push(offer)
    mc8Save(storage, mc8MarketKey, JSON.stringify(market))
    mc8CommunityDirty = true
    console.info('[Mistral Mercado] ' + offer.nombre + ' publicó #' + offer.id + ' ' + kind + ' ' + price + ' CC: ' + description)
    return 'Publicaste la oferta #' + offer.id + ' (' + kind + ', ' + price + ' CC). Se verá en la página del mercado durante ' +
        mc8MarketRules.days + ' días.'
}

// ---------- Archivo de la página ----------
function mc8CommunityData(server, now) {
    let storage = server.getPersistentData()
    let profiles = mc8ReadProfiles(storage)
    let online = {}
    let list = server.getPlayerList().getPlayers()
    for (let i = 0; i < list.size(); i++) online[String(list.get(i).getUuid())] = true
    let nameOf = uuid => profiles[uuid] ? profiles[uuid].nombre : '?'
    let board = mc8ContractBoard(storage, now, nameOf)
    mc8Achievements()
    let players = []
    for (let uuid in profiles) {
        let profile = profiles[uuid]
        let wallet = mc8ReadWallet(storage, uuid)
        let books = mc8BookSummary(storage, uuid)
        let title = null
        if (wallet.show && books.libros[wallet.show]) {
            title = {codigo: wallet.show, ruta: books.libros[wallet.show].ruta, nivel: books.libros[wallet.show].niveles}
        }
        let achievements = books.logros.concat(board.wins[uuid] || [])
        achievements.sort((a, b) => b.at - a.at)
        let entry = {nombre: profile.nombre, online: !!online[uuid], visto: profile.visto, desde: profile.desde, pg: wallet.pg,
            titulo: title, libros: books.libros, desafios: books.desafios, maestrias: books.maestrias,
            progreso: mc8TotalChallenges ? mc8Round(books.desafios * 100 / mc8TotalChallenges, 1) : 0,
            stats: profile.stats || null, logros: achievements.slice(0, 8)}
        if (profile.skin) entry.skin = profile.skin
        if (profile.fino) entry.fino = true
        players.push(entry)
    }
    players.sort((a, b) => b.pg - a.pg || a.nombre.toLowerCase().localeCompare(b.nombre.toLowerCase()))
    let market = mc8ReadMarket(storage, now)
    let offers = market.ofertas.map(offer => ({id: offer.id, tipo: offer.tipo, precio: offer.precio, texto: offer.texto,
        nombre: profiles[offer.uuid] ? profiles[offer.uuid].nombre : offer.nombre, desde: offer.desde, hasta: offer.hasta}))
    offers.sort((a, b) => b.desde - a.desde)
    return {at: now, desafiosTotales: mc8TotalChallenges, jugadores: players,
        contratos: {activos: board.activos, votables: board.votables, historial: board.historial}, mercado: offers}
}

function mc8CommunityTick(server, now) {
    let at = now || Date.now()
    try {
        mc8ProfileBackfill(server, at)
    } catch (error) {
        mc8CommunityReport('jugadores anteriores', error)
    }
    try {
        let data = mc8CommunityData(server, at)
        let JsonIO = Java.loadClass('dev.latvian.mods.kubejs.util.JsonIO')
        JsonIO.write(mc8CommunityFile, JsonIO.parseRaw(JSON.stringify(data)))
        mc8CommunityWrites++
        mc8CommunityDirty = false
        mc8CommunityFailed.escritura = false
        return true
    } catch (error) {
        mc8CommunityError = String(error)
        mc8CommunityReport('escritura', 'No se pudo escribir ' + mc8CommunityFile + ': ' + error)
        return false
    }
}

function mc8CommunityCheck(server) {
    let ok = mc8CommunityTick(server)
    return 'Comunidad: ' + (ok ? 'bien' : 'falló · ' + mc8CommunityError) + ' · escrituras: ' + mc8CommunityWrites
}

for (let name of ['PlayerLoggedInEvent', 'PlayerLoggedOutEvent']) {
    NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$' + name), event => {
        let player = event.getEntity()
        try {
            // Solo en el servidor dedicado, como la página: en un mundo local no hay a quién mostrárselo.
            if (!mc8ServerPlayer(player) || !mc8WebDedicated(player.getServer())) return
            mc8ProfileUpdate(player.getServer(), player, Date.now(), true)
        } catch (error) {
            mc8CommunityReport('perfil', error)
        }
    })
}

ServerEvents.tick(event => {
    let server = event.server
    let tick = server.getTickCount()
    // Una foto de estadísticas cada 10 s, un jugador por vez; la página cada minuto, o a los 5 s de una oferta.
    if (tick % 200 === 93 && mc8WebDedicated(server)) {
        try {
            mc8ProfileTick(server, Date.now())
        } catch (error) {
            mc8CommunityReport('perfil', error)
        }
    }
    if ((tick % 1200 === 637 || (mc8CommunityDirty && tick % 100 === 61)) && mc8WebDedicated(server)) mc8CommunityTick(server)
})
