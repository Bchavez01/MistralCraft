// Anuncio de contratos (pedido del fundador el 20 de diciembre de 2026). Al publicar, todos ven un título en pantalla y
// el detalle en el chat. Mientras dure, una barra arriba muestra a todos el tiempo restante, y el marcador lateral muestra a
// cada jugador su propio avance. Todo es del servidor: los jugadores no instalan nada.

function mc8Left(ms) {
    let seconds = Math.max(0, Math.floor(ms / 1000))
    let hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds / 60) % 60
    let two = n => (n < 10 ? '0' : '') + n
    if (hours >= 48) return Math.floor(hours / 24) + ' d ' + (hours % 24) + ' h'
    if (hours >= 1) return hours + ' h ' + two(minutes) + ' min'
    return minutes + ':' + two(seconds % 60)
}

function mc8ContractTitle(pub) {
    let card = mc8Cards[pub.rule.id]
    return card ? card.name : pub.rule.id
}

// extra reemplaza el objetivo de la ficha cuando la publicación lo concreta (bioma, destino).
function mc8Announce(server, result, extra) {
    let found = /^Publicada (\S+)/.exec(result)
    if (!found) return
    let id = found[1]
    let pub = mc8ByPublication(id).peek(server.getPersistentData())
    if (!pub || pub.id !== id) return
    let card = mc8Cards[pub.rule.id] || {}
    let name = mc8ContractTitle(pub)
    let reward = card.reward || (pub.rule.cc + ' CC / ' + pub.rule.pg + ' PG')
    let join = pub.rule.auto ? {text: 'Participas automáticamente.', color: 'green'} :
        pub.rule.kind === 'obra' ? {text: '[Postular]', color: 'aqua', underlined: true,
            clickEvent: {action: 'suggest_command', value: '/mcdev postular ' + id + ' {"nota":""}'}} :
        {text: '[Activar]', color: 'aqua', underlined: true, clickEvent: {action: 'run_command', value: '/mcdev activar ' + id}}
    let run = text => server.runCommandSilent(text)
    run('title @a times 10 80 20')
    run('title @a subtitle ' + JSON.stringify({text: name, color: 'yellow'}))
    run('title @a title ' + JSON.stringify({text: '¡Nuevo contrato!', color: 'gold', bold: true}))
    run('execute as @a at @s run playsound minecraft:ui.toast.challenge_complete master @s')
    run('tellraw @a ' + JSON.stringify(['', {text: '[Contrato] ', color: 'gold'}, {text: name, color: 'yellow'},
        {text: ' · ' + (extra || card.goal || '') + '\n', color: 'white'},
        {text: 'Premio: ' + reward + (pub.endsAt ? ' · Plazo: ' + mc8Left(pub.endsAt - pub.startsAt) : '') + ' · ', color: 'gray'}, join]))
}


// Contratos activos, el que vence antes primero. MAG-I-04 es un ensayo del libro de Magia y no se muestra.
function mc8ActiveContracts(storage, now) {
    let motors = [{id: 'CTR-15', motor: mc8Motor}]
    for (let lab in mc8Labs) if (lab !== 'MAG-I-04') motors.push({id: lab, motor: mc8Labs[lab]})
    let list = []
    for (let entry of motors) {
        let pub = entry.motor.peek(storage)
        if (!pub || pub.status !== 'active' || (pub.endsAt !== null && now >= pub.endsAt)) continue
        list.push({bar: 'mc8:' + entry.id.toLowerCase(), pub: pub})
    }
    let end = item => item.pub.endsAt === null ? Infinity : item.pub.endsAt
    list.sort((a, b) => end(a) - end(b))
    return list
}

// Barra de jefe por contrato, para todos: nombre y tiempo restante. Se vacía con el plazo y se pone roja en los últimos
// 10 minutos. Las barras quedan guardadas en el mundo: tras cargar el script se quitan las que hubiera.
let mc8Bars = null
let mc8BarsPlayers = {count: -1, at: 0}
function mc8BarsTick(server, now) {
    let run = text => server.runCommandSilent(text)
    if (!mc8Bars) {
        run('scoreboard objectives remove mc8_contratos')
        run('bossbar remove mc8:ctr-15')
        for (let lab in mc8Labs) if (lab !== 'MAG-I-04') run('bossbar remove mc8:' + lab.toLowerCase())
        mc8Bars = {}
    }
    let count = server.getPlayerList().getPlayers().size()
    let everyone = count !== mc8BarsPlayers.count || now - mc8BarsPlayers.at >= 5000
    if (everyone) mc8BarsPlayers = {count: count, at: now}
    let seen = {}
    for (let item of mc8ActiveContracts(server.getPersistentData(), now)) {
        let pub = item.pub
        if (pub.endsAt === null) continue
        let id = item.bar
        seen[id] = true
        let left = Math.ceil((pub.endsAt - now) / 1000)
        let name = JSON.stringify(['', {text: mc8ContractTitle(pub), color: 'yellow'}, {text: ' · ' + mc8Left(pub.endsAt - now), color: 'white'}])
        let color = left <= 600 ? 'red' : 'yellow'
        let bar = mc8Bars[id]
        if (!bar || bar.pub !== pub.id) {
            if (bar) run('bossbar remove ' + id)
            run('bossbar add ' + id + ' ' + name)
            run('bossbar set ' + id + ' max ' + Math.max(1, Math.round((pub.endsAt - pub.startsAt) / 1000)))
            bar = mc8Bars[id] = {pub: pub.id, name: name}
            run('bossbar set ' + id + ' players @a')
        } else if (everyone) run('bossbar set ' + id + ' players @a')
        if (bar.name !== name) run('bossbar set ' + id + ' name ' + name)
        if (bar.color !== color) run('bossbar set ' + id + ' color ' + color)
        if (bar.value !== left) run('bossbar set ' + id + ' value ' + left)
        bar.name = name
        bar.color = color
        bar.value = left
    }
    for (let id in mc8Bars) {
        if (seen[id]) continue
        run('bossbar remove ' + id)
        delete mc8Bars[id]
    }
}

// Nombre traducible de lo que pide un objetivo: el cliente lo muestra en su idioma.
let mc8ItemKeys = {}
function mc8ItemKey(id) {
    if (!mc8ItemKeys[id]) {
        try {
            let location = Java.loadClass('net.minecraft.resources.ResourceLocation').parse(id)
            mc8ItemKeys[id] = String(Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM['get(net.minecraft.resources.ResourceLocation)'](location).getDescriptionId())
        } catch (error) {
            mc8ItemKeys[id] = id
        }
    }
    return mc8ItemKeys[id]
}

let mc8Dimensions = {'minecraft:overworld': 'Superficie', 'minecraft:the_nether': 'Nether', 'minecraft:the_end': 'End', 'aether:the_aether': 'Aether'}
function mc8ContractGoalLabel(signal, key) {
    let dotted = key.replace(':', '.')
    if (signal === 'kill') return {translate: 'entity.' + dotted}
    if (signal === 'craft' || signal === 'table') return {translate: mc8ItemKey(key)}
    if (signal === 'biome' || signal === 'photo') return {translate: 'biome.' + dotted}
    if (signal === 'dimension') return {text: mc8Dimensions[key] || key}
    if (signal === 'point') return {text: 'Llegar al destino'}
    if (signal === 'trade') return {text: 'Comercios'}
    return {text: key.charAt(0).toUpperCase() + key.substring(1)}
}

// Líneas de avance de un jugador en un contrato. Cada línea es una lista de trozos de texto JSON.
function mc8MyProgress(pub, uuid) {
    let rule = pub.rule
    let p = pub.participants[uuid]
    let mine = p || {}
    let text = (value, color) => ({text: value, color: color || 'white'})
    let count = (done, goal) => text(' ' + done + '/' + goal, done >= goal ? 'green' : 'white')
    if (pub.receipts[uuid]) return [[text('  ✔ Cobrado', 'green')]]
    if (!rule.auto && !p) return [[text(rule.kind === 'obra' ? '  Postula: /mcdev postular' : '  Sin activar: /mcdev activar', 'aqua')]]
    if (rule.id === 'CTR-01') {
        return [[text('  '), {translate: 'biome.' + rule.biome.replace(':', '.'), color: 'white'}],
            [text('  Ganadores'), count(Object.keys(pub.receipts).length, rule.winners)]]
    }
    if (rule.id === 'CTR-12') return [[text('  Global'), count(pub.total || 0, rule.goal)], [text('  Tú'), count(mine.units || 0, rule.cap)]]
    if (rule.id === 'CTR-21') return [[text('  '), {translate: mc8ItemKey(rule.target), color: 'white'}, count(mine.units || 0, rule.goal)]]
    if (rule.signal === 'boss' || rule.id === 'CTR-15') return [[text('  Haz al menos ' + Math.round(rule.fraction * 100) + ' % del daño')]]
    if (rule.kind === 'obra') return [[text('  Hitos'), count(((pub.work || {}).stages || []).length, 4)]]
    if (rule.kind === 'global') return [[text('  Global'), count(pub.total || 0, rule.goal)], [text('  Tú'), count(mine.units || 0, rule.cap)]]
    if (rule.kind === 'consejo') return [[text('  Tus aportes'), count(mine.units || 0, rule.cap)]]
    let goals = Object.assign({}, rule.partial || {}, rule.goals || {})
    let keys = Object.keys(goals)
    let have = mine.counts || {}
    let lines = []
    if (keys.length > 4) {
        lines.push([text('  Objetivos'), count(keys.filter(key => (have[key] || 0) >= goals[key]).length, keys.length)])
    } else {
        for (let key of keys) {
            let label = mc8ContractGoalLabel(rule.signal, key)
            label.color = 'white'
            lines.push([text('  '), label, count(have[key] || 0, goals[key])])
        }
    }
    if (rule.villagers) lines.push([text('  Aldeanos'), count(Object.keys(mine.seen || {}).length, rule.villagers)])
    return lines
}

// Marcador de un jugador: nombre de cada contrato y su avance, hasta 15 líneas.
function mc8SidebarLines(active, uuid) {
    let lines = []
    for (let item of active) {
        let name = mc8ContractTitle(item.pub)
        if (name.length > 24) name = name.substring(0, 23) + '…'
        let block = [[{text: name, color: 'yellow'}]].concat(mc8MyProgress(item.pub, uuid))
        if (lines.length + block.length > 15) break
        for (let line of block) lines.push(JSON.stringify([''].concat(line)))
    }
    return lines
}

// El marcador lateral de Minecraft es uno para todos. Para que cada jugador vea su avance se le envía a él solo un
// marcador propio, que el servidor no guarda. mc8Sidebars recuerda lo enviado; cada 30 s se reenvía entero por si el
// cliente lo perdió. Un objetivo repetido desconecta al cliente: antes de crearlo siempre se borra.
let mc8Net = null
let mc8Sidebars = {}
let mc8SidebarName = 'mc8_avance_contratos'
function mc8NetClasses(server) {
    if (mc8Net) return mc8Net
    let load = name => Java.loadClass(name)
    // fromJson tiene otra versión con JsonElement, y KubeJS convierte el texto en un elemento de cadena: el marcador mostraba
    // el JSON tal cual (ensayo del 20 de diciembre). fromJsonLenient solo recibe texto.
    let parse = json => load('net.minecraft.network.chat.Component$Serializer').fromJsonLenient(json, server.registryAccess())
    let board = new (load('net.minecraft.world.scores.Scoreboard'))()
    let objective = board.addObjective(mc8SidebarName, load('net.minecraft.world.scores.criteria.ObjectiveCriteria').DUMMY,
        parse(JSON.stringify({text: 'Contratos', color: 'gold', bold: true})),
        load('net.minecraft.world.scores.criteria.ObjectiveCriteria$RenderType').INTEGER, false,
        load('net.minecraft.network.chat.numbers.BlankFormat').INSTANCE)
    mc8Net = {parse: parse, objective: objective, Optional: load('java.util.Optional'),
        SetObjective: load('net.minecraft.network.protocol.game.ClientboundSetObjectivePacket'),
        SetDisplay: load('net.minecraft.network.protocol.game.ClientboundSetDisplayObjectivePacket'),
        SetScore: load('net.minecraft.network.protocol.game.ClientboundSetScorePacket'),
        ResetScore: load('net.minecraft.network.protocol.game.ClientboundResetScorePacket'),
        sidebar: load('net.minecraft.world.scores.DisplaySlot').SIDEBAR}
    return mc8Net
}

function mc8SidebarSend(server, player, lines, now) {
    let uuid = String(player.getUuid())
    let old = mc8Sidebars[uuid]
    // Un marcador abierto se reenvía entero cada 30 s; uno cerrado no hace falta volver a cerrarlo.
    if (old && old.open && now - old.at >= 30000) old = null
    if (old && !old.open && !lines.length) return
    let net = mc8NetClasses(server)
    let send = packet => player.connection.send(packet)
    if (!lines.length) {
        send(new net.SetObjective(net.objective, 1))
        mc8Sidebars[uuid] = {open: false, lines: [], at: now}
        return
    }
    if (!old || !old.open) {
        send(new net.SetObjective(net.objective, 1))
        send(new net.SetObjective(net.objective, 0))
        send(new net.SetDisplay(net.sidebar, net.objective))
        old = {lines: []}
        mc8Sidebars[uuid] = {open: true, lines: lines, at: now}
    } else mc8Sidebars[uuid] = {open: true, lines: lines, at: old.at}
    for (let index = 0; index < Math.max(lines.length, old.lines.length); index++) {
        let owner = 'mc8.' + index
        if (index >= lines.length) send(new net.ResetScore(owner, mc8SidebarName))
        else if (old.lines[index] !== lines[index]) {
            send(new net.SetScore(owner, mc8SidebarName, 99 - index, net.Optional.of(net.parse(lines[index])), net.Optional.empty()))
        }
    }
}

function mc8SidebarTick(server, now) {
    let active = mc8ActiveContracts(server.getPersistentData(), now)
    let players = server.getPlayerList().getPlayers()
    for (let index = 0; index < players.size(); index++) {
        let player = players.get(index)
        mc8SidebarSend(server, player, mc8SidebarLines(active, String(player.getUuid())), now)
    }
}

// Al entrar, cambiar de dimensión o reaparecer, el marcador se reenvía entero.
for (let name of ['PlayerLoggedInEvent', 'PlayerChangedDimensionEvent', 'PlayerRespawnEvent']) {
    NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$' + name), event => {
        delete mc8Sidebars[String(event.getEntity().getUuid())]
    })
}

ServerEvents.tick(event => {
    let server = event.server
    if (server.getTickCount() % 20 !== 11) return
    let now = Date.now()
    try {
        mc8BarsTick(server, now)
    } catch (error) {
        mc8Report('Barras', error)
    }
    try {
        mc8SidebarTick(server, now)
    } catch (error) {
        mc8Report('Marcador', error)
    }
})
