// CTR-01. Participación automática: cuenta quien entra al bioma después de publicarse la carrera.
function mc8Biome(player) {
    return String(player.getBlock().getBiomeId())
}

// Un fallo repetido en cada muestreo se registra una sola vez.
let mc8Reported = {}
function mc8Report(where, error) {
    let text = '[Mistral ' + where + '] ' + error
    if (mc8Reported[text]) return
    mc8Reported[text] = true
    console.error(text)
}

// people: [{uuid, name, inside}]. Para ganar hay que haber sido visto antes fuera del bioma.
function mc8RaceSample(storage, now, people) {
    return mc8Labs['CTR-01'].transition(storage, now, (state, pub) => {
        let news = {winners: [], tied: [], status: pub ? pub.status : 'expired'}
        if (!pub) return {message: news, changed: false}
        let changed = false
        if (!pub.outside) pub.outside = {}
        let arrivals = []
        for (let person of people) {
            if (pub.receipts[person.uuid]) continue
            if (person.inside) {
                if (pub.outside[person.uuid]) arrivals.push({uuid: person.uuid, name: person.name})
            } else if (!pub.outside[person.uuid]) {
                pub.outside[person.uuid] = true
                changed = true
            }
        }
        if (!arrivals.length) return {message: news, changed: changed}
        let free = pub.rule.winners - Object.keys(pub.receipts).length
        if (arrivals.length > free) {
            // Desempate sin ratificar: se retiene y no se elige por orden de conexión.
            pub.status = 'held'
            pub.tied = arrivals
            news.tied = arrivals
        } else {
            for (let winner of arrivals) mc8Receipt(pub, winner.uuid, now, pub.rule.cc, pub.rule.pg, pub.id)
            news.winners = arrivals
            if (arrivals.length === free) pub.status = 'completed'
        }
        if (pub.status !== 'active') {
            pub.closedAt = now
            state.active = ''
        }
        news.status = pub.status
        return {message: news, changed: true}
    })
}

// /mcdev cancelar <publicación>, para cualquier contrato (antes solo la carrera; ampliado el 20 de diciembre de 2026). Lo
// ya cobrado se conserva y lo pendiente no se paga. La publicación sigue contando para el límite del capítulo y para las
// 48 h entre carreras.
function mc8CancelContract(storage, now, id, actor, player) {
    let name = ''
    let result = mc8ByPublication(id).transition(storage, now, (state, pub) => {
        if (!pub || pub.id !== id) return mc8Result('Publicación inactiva: ' + id + '. Mira su ID en el anuncio o con /mcdev estado.')
        pub.status = 'cancelled'
        pub.closedAt = now
        state.active = ''
        name = mc8ContractTitle(pub)
        return mc8Result('Contrato cancelado: ' + id + ' · ' + name, true)
    })
    if (name) player.getServer().tell('§6[Contrato] §c' + name + ' fue cancelado.')
    return result
}

function mc8BiomeExists(server, biome) {
    try {
        let registries = Java.loadClass('net.minecraft.core.registries.Registries')
        let location = Java.loadClass('net.minecraft.resources.ResourceLocation')
        return !!server.registryAccess().registryOrThrow(registries.BIOME)['containsKey(net.minecraft.resources.ResourceLocation)'](location.parse(biome))
    } catch (error) {
        mc8Report('CTR-01', 'No se pudo comprobar el registro de biomas: ' + error)
        return true
    }
}

function mc8PublishRace(storage, now, text, actor, player) {
    let parts = text.trim().split(/\s+/)
    let here = parts[0] === 'aqui'
    let biome = here ? mc8Biome(player) : parts[0]
    if (biome.indexOf(':') < 0) biome = 'minecraft:' + biome
    let minutes = Number(parts[1] || 60)
    if (parts.length > 2 || !/^[a-z0-9_.-]+:[a-z0-9_.\/-]+$/.test(biome) ||
        !Number.isInteger(minutes) || minutes < 1 || minutes > 60) {
        return 'Uso: /mcdev bioma <bioma|aqui> [minutos de 1 a 60]'
    }
    let server = player.getServer()
    if (!here && !mc8BiomeExists(server, biome)) return 'No existe el bioma ' + biome
    let message = mc8Labs['CTR-01'].publish(storage, now, 'CTR-01', actor, {biome: biome, minutes: minutes})
    mc8Announce(server, message, 'Encuentra el bioma ' + biome + '. Ganan los 3 primeros. Si ya estás dentro, sal y vuelve a entrar.')
    return message
}

function mc8RaceTick(server) {
    let storage = server.getPersistentData()
    let pub = mc8Labs['CTR-01'].peek(storage)
    if (!pub) return
    let people = []
    let players = server.getPlayerList().getPlayers()
    for (let index = 0; index < players.size(); index++) {
        let player = players.get(index)
        if (player.isSpectator() || mc8InTour(player.getUuid())) continue
        people.push({uuid: String(player.getUuid()), name: String(player.getGameProfile().getName()),
            inside: mc8Biome(player) === pub.rule.biome})
    }
    let news = mc8RaceSample(storage, Date.now(), people)
    for (let winner of news.winners) {
        server.tell('§6[MistralCraft] §a' + winner.name + '§f encontró el bioma: ' +
            pub.rule.cc + ' CC y ' + pub.rule.pg + (pub.wallet ? ' PG.' : ' PG simulados.'))
    }
    if (news.status === 'completed') server.tell('§6[MistralCraft] §fContrato cerrado: ya hay 3 ganadores.')
    if (news.status === 'expired') server.tell('§6[MistralCraft] §cEl contrato del bioma terminó por tiempo.')
    if (news.status === 'held') {
        server.tell('§6[MistralCraft] §eLlegada simultánea por las últimas plazas, en revisión: ' +
            news.tied.map(person => person.name).join(', '))
    }
}
