// Mapa web con BlueMap (mod solo de servidor). Pedido del fundador del 21 de diciembre de 2026.
// Cada jugador elige si aparece en el mapa en vivo; mientras no elige, queda oculto. La elección vive en los datos del
// mundo y se vuelve a aplicar en cada entrada, porque BlueMap puede olvidarla al reiniciar.
// El 22 de diciembre de 2026 el fundador quitó BlueMap del servidor: sin el mod no se pregunta nada y /mcdev mapa solo
// guarda la elección para cuando vuelva. La página de rendimiento que lo reemplaza está en 29_web.js.
// El 24 de diciembre de 2026, ya con 8 núcleos, ServerCore y C2ME, el fundador pidió volver a ponerlo con un protocolo
// para apagarlo si el rendimiento explota: ver mc8MapGuard más abajo.
// El 25 de diciembre de 2026 pidió en cambio un mapa estático: el terreno lo exporta uNmINeD en su PC y se sube a
// web/mapa/; el servidor solo agrega a web/estado.json, que ya escribe cada 5 s, la posición de quienes eligieron
// aparecer. No recorre chunks ni lee regiones. Un administrador lo enciende con /mcdev mapaweb encender; desde ahí se
// hace la misma pregunta al entrar que con BlueMap.

function mc8MapKey(uuid) {
    return 'mistral_viii_dev_mapa_' + uuid
}

// 'si', 'no' o '' si todavía no eligió.
function mc8MapChoice(storage, uuid) {
    return String(storage.getString(mc8MapKey(uuid)) || '')
}

// La API de BlueMap, o null si el mod no está o todavía no arrancó. La clase se busca una sola vez: sin el mod,
// reintentar cada 5 s llenaría el registro de errores.
let mc8BlueMapClass
function mc8BlueMap() {
    if (mc8BlueMapClass === undefined) {
        try {
            mc8BlueMapClass = Java.loadClass('de.bluecolored.bluemap.api.BlueMapAPI')
        } catch (error) {
            mc8BlueMapClass = null
        }
    }
    if (!mc8BlueMapClass) return null
    // Sin typeof: en KubeJS real algunos métodos no llegan como función (ver mc8WebDedicated).
    let found
    try {
        found = mc8BlueMapClass.getInstance()
    } catch (error) {
        return null
    }
    return found && found.isPresent() ? found.get() : null
}

// Protocolo de rendimiento del mapa. Cada 5 s, con las cifras de spark que lee la página de rendimiento:
// - MSPT medio de 10 s sobre 45 ms o TPS de 10 s bajo 18, tres lecturas seguidas (15 s): se pausa el render.
//   El mapa web sigue abierto y los jugadores siguen moviéndose en él; solo deja de dibujar terreno nuevo.
// - Se reanuda solo tras 5 minutos seguidos con MSPT bajo 30 ms y TPS de 19,5 o más, y nunca antes de 10 minutos.
// - A la tercera pausa en 2 horas queda retenido hasta que un administrador use /mcdev render reanudar.
// /mcdev render pausar lo deja en pausa también tras reiniciar, hasta /mcdev render reanudar.
let mc8MapRenderKey = 'mistral_viii_dev_mapa_render'
let mc8MapRules = {slowMspt: 45, slowTps: 18, slowSamples: 3, goodMspt: 30, goodTps: 19.5, goodSamples: 60,
    minPause: 600000, maxTrips: 3, tripWindow: 7200000}
let mc8MapGuardState = {paused: false, held: false, since: 0, reason: '', slow: 0, good: 0, trips: []}

// isRunning tiene la forma de isDedicatedServer, que KubeJS real no entregó como función: se cae a la propiedad.
function mc8MapRunning(render) {
    try {
        return !!render.isRunning()
    } catch (error) {
        return !!render.running
    }
}

function mc8MapManual(storage) {
    return String(storage.getString(mc8MapRenderKey) || '') === 'pausado'
}

// Aviso a los administradores conectados y a la consola.
function mc8MapTellAdmins(server, text) {
    console.info('[Mistral Mapa] ' + text)
    let list = server.getPlayerList().getPlayers()
    for (let i = 0; i < list.size(); i++) {
        let player = list.get(i)
        try {
            if (player.hasPermissions(2)) player.tell('§6[Mistral] §f' + text)
        } catch (error) {
            // Sin permisos legibles no se avisa a ese jugador; la consola ya lo registró.
        }
    }
}

// Devuelve el estado del mapa para la página, o null sin BlueMap.
function mc8MapGuard(server, status, now) {
    let api = mc8BlueMap()
    if (!api) return null
    let render = api.getRenderManager()
    let state = mc8MapGuardState
    let rules = mc8MapRules
    let manual = mc8MapManual(server.getPersistentData())
    let mspt = status.mspt && typeof status.mspt.media === 'number' ? status.mspt.media : null
    let tps = status.tps && typeof status.tps.s10 === 'number' ? status.tps.s10 : null
    let slow = (mspt !== null && mspt > rules.slowMspt) || (tps !== null && tps < rules.slowTps)
    let good = mspt !== null && mspt < rules.goodMspt && (tps === null || tps >= rules.goodTps)
    state.slow = slow ? state.slow + 1 : 0
    state.good = good ? state.good + 1 : 0
    let running = mc8MapRunning(render)
    if (manual) {
        // También después de reiniciar, porque BlueMap arranca dibujando.
        if (running) render.stop()
        running = false
    } else if (state.paused && running) {
        // Alguien lo reanudó a mano con /bluemap start: se respeta y se vuelve a vigilar.
        state.paused = false
        state.held = false
    } else if (!state.paused && running && state.slow >= rules.slowSamples) {
        render.stop()
        running = false
        state.paused = true
        state.since = now
        state.good = 0
        state.trips = state.trips.filter(at => now - at < rules.tripWindow).concat([now])
        state.held = state.trips.length >= rules.maxTrips
        state.reason = 'MSPT ' + (mspt === null ? '?' : mspt) + ' ms · TPS ' + (tps === null ? '?' : tps)
        mc8MapTellAdmins(server, 'Mapa en pausa: el servidor va lento (' + state.reason + '). ' + (state.held
            ? 'Es la ' + state.trips.length + 'ª vez en 2 horas: queda en pausa hasta /mcdev render reanudar.'
            : 'Se reanuda solo cuando lleve 5 minutos estable.'))
    } else if (state.paused && !state.held && state.good >= rules.goodSamples && now - state.since >= rules.minPause) {
        render.start()
        running = true
        state.paused = false
        mc8MapTellAdmins(server, 'Mapa reanudado: el servidor lleva 5 minutos estable.')
    }
    return {renderizando: running, cola: Number(render.renderQueueSize()), hilos: Number(render.renderThreadCount()),
        modo: manual ? 'manual' : state.paused ? (state.held ? 'retenido' : 'pausa') : 'auto',
        motivo: !manual && state.paused ? state.reason : '', desde: !manual && state.paused ? state.since : 0}
}

// /mcdev render pausar | reanudar | estado (administradores).
function mc8MapRender(storage, now, text, uuid, player) {
    let api = mc8BlueMap()
    if (!api) return 'BlueMap no está instalado o todavía no arranca.'
    let render = api.getRenderManager()
    let word = text.trim().toLowerCase()
    if (word === 'pausar') {
        storage.putString(mc8MapRenderKey, 'pausado')
        render.stop()
        mc8MapTellAdmins(player.getServer(), String(player.getGameProfile().getName()) + ' pausó el render del mapa.')
        return 'Render del mapa en pausa, también tras reiniciar, hasta /mcdev render reanudar. El mapa sigue visible.'
    }
    if (word === 'reanudar') {
        storage.putString(mc8MapRenderKey, '')
        mc8MapGuardState = {paused: false, held: false, since: 0, reason: '', slow: 0, good: 0, trips: []}
        render.start()
        mc8MapTellAdmins(player.getServer(), String(player.getGameProfile().getName()) + ' reanudó el render del mapa.')
        return 'Render del mapa reanudado. Si el servidor se pone lento, se vuelve a pausar solo.'
    }
    if (word === 'estado') {
        let state = mc8MapGuardState
        let mode = mc8MapManual(storage) ? 'en pausa por un administrador'
            : state.paused ? (state.held ? 'retenido tras 3 pausas en 2 horas' : 'en pausa automática (' + state.reason + ')') : 'automático'
        return 'Render ' + (mc8MapRunning(render) ? 'activo' : 'detenido') + ' · ' + mode + ' · ' + render.renderQueueSize() +
            ' tareas en cola · ' + render.renderThreadCount() + ' hilos'
    }
    return 'Usa /mcdev render pausar, /mcdev render reanudar o /mcdev render estado.'
}

function mc8MapApply(uuid, visible) {
    let api = mc8BlueMap()
    if (!api) return false
    api.getWebApp().setPlayerVisibility(Java.loadClass('java.util.UUID').fromString(uuid), visible)
    return true
}

function mc8MapChoose(storage, now, text, uuid, player) {
    let word = text.trim().toLowerCase()
    if (word !== 'si' && word !== 'sí' && word !== 'no') return 'Usa /mcdev mapa si para aparecer en el mapa web, o /mcdev mapa no para ocultarte.'
    let visible = word !== 'no'
    storage.putString(mc8MapKey(uuid), visible ? 'si' : 'no')
    let applied = mc8MapApply(uuid, visible) || mc8WebMapOn(storage)
    return (visible ? 'Apareces en el mapa web en vivo.' : 'Ya no apareces en el mapa web.') +
        (applied ? '' : ' (El mapa web no está activo en este servidor; se aplicará cuando lo esté.)')
}

// Mapa estático de uNmINeD. Encendido o apagado lo decide un administrador; queda guardado en los datos del mundo.
let mc8WebMapKey = 'mistral_viii_dev_mapa_web'
let mc8WebMapDim = 'minecraft:overworld'

function mc8WebMapOn(storage) {
    return String(storage.getString(mc8WebMapKey) || '') === 'si'
}

// ¿Hay que preguntar al entrar? Con BlueMap o con el mapa web encendido.
function mc8MapAsks(server) {
    return !!mc8BlueMap() || mc8WebMapOn(server.getPersistentData())
}

// Posiciones para la página: solo conectados que eligieron aparecer, sin UUID, redondeadas al bloque. Los espectadores
// no aparecen. Quien se desconecta sale de la lista en la siguiente escritura (5 s) y no queda guardada su última
// posición en ninguna parte.
function mc8WebPositions(server) {
    let storage = server.getPersistentData()
    let list = server.getPlayerList().getPlayers()
    let out = []
    for (let i = 0; i < list.size(); i++) {
        let player = list.get(i)
        try {
            if (mc8MapChoice(storage, String(player.getUuid())) !== 'si') continue
            let spectator = false
            try {
                spectator = !!player.isSpectator()
            } catch (error) {
                spectator = false
            }
            if (spectator) continue
            let entry = {nombre: String(player.getGameProfile().getName()), x: Math.round(Number(player.getX())),
                z: Math.round(Number(player.getZ())), dim: String(player.getLevel().getDimension())}
            let skin = mc8SkinHash(player)
            if (skin) entry.skin = skin
            out.push(entry)
        } catch (error) {
            mc8Report('Mapa', 'No se pudo leer la posición de un jugador: ' + error)
        }
    }
    out.sort((a, b) => a.nombre.toLowerCase() < b.nombre.toLowerCase() ? -1 : 1)
    return out
}

// Lo que va en estado.json: null si está apagado. «ocultos» cuenta conectados que no aparecen, sin decir quiénes.
function mc8WebMapStatus(server) {
    if (!mc8WebMapOn(server.getPersistentData())) return null
    let positions = mc8WebPositions(server)
    return {dimension: mc8WebMapDim, jugadores: positions, ocultos: Math.max(0, Number(server.getPlayerList().getPlayers().size()) - positions.length)}
}

// /mcdev mapaweb encender | apagar | estado (administradores).
function mc8WebMapSwitch(storage, now, text, uuid, player) {
    let word = text.trim().toLowerCase()
    let server = player.getServer()
    if (word === 'encender') {
        storage.putString(mc8WebMapKey, 'si')
        // A los conectados que nunca eligieron se les pregunta cuando se muevan, como al entrar.
        let list = server.getPlayerList().getPlayers()
        for (let i = 0; i < list.size(); i++) mc8MapQueue(list.get(i), storage, now)
        mc8MapTellAdmins(server, String(player.getGameProfile().getName()) + ' encendió el mapa web.')
        return 'Mapa web encendido: estado.json publica cada 5 s la posición de quienes eligieron aparecer. Al resto se le pregunta al moverse.'
    }
    if (word === 'apagar') {
        storage.putString(mc8WebMapKey, '')
        mc8MapTellAdmins(server, String(player.getGameProfile().getName()) + ' apagó el mapa web.')
        return 'Mapa web apagado: ya no se publica ninguna posición. El terreno sigue visible en la página.'
    }
    if (word === 'estado') {
        if (!mc8WebMapOn(storage)) return 'Mapa web apagado. Enciéndelo con /mcdev mapaweb encender.'
        let positions = mc8WebPositions(server)
        let here = positions.filter(p => p.dim === mc8WebMapDim).length
        return 'Mapa web encendido · ' + positions.length + ' visibles (' + here + ' en el mundo principal) · ' +
            Math.max(0, Number(server.getPlayerList().getPlayers().size()) - positions.length) + ' ocultos'
    }
    return 'Usa /mcdev mapaweb encender, /mcdev mapaweb apagar o /mcdev mapaweb estado.'
}

function mc8MapPrompt(player) {
    player.getServer().runCommandSilent('tellraw ' + String(player.getGameProfile().getName()) + ' ' + JSON.stringify(['',
        {text: '[Mapa web] ', color: 'aqua'},
        {text: 'El servidor tiene un mapa en vivo en el navegador. ¿Quieres que tu posición aparezca en él? Por ahora estás oculto. ', color: 'white'},
        {text: '[Aparecer]', color: 'green', underlined: true, clickEvent: {action: 'run_command', value: '/mcdev mapa si'}},
        {text: ' '},
        {text: '[Seguir oculto]', color: 'red', underlined: true, clickEvent: {action: 'run_command', value: '/mcdev mapa no'}},
        {text: '\nPuedes cambiarlo cuando quieras con /mcdev mapa si o /mcdev mapa no.', color: 'gray'}]))
}

// La pregunta se hace en pantalla, con un libro que el servidor abre sin dárselo: el cliente recibe el libro en la
// casilla de la mano, lo abre y recibe de vuelta lo que tenía ahí. El inventario real no cambia y no hace falta ningún
// mod en el cliente. Los botones ejecutan /mcdev mapa y cierran el libro.
let mc8MapQuestion = [
    {text: 'Mapa web\n\n', bold: true, color: 'dark_green'},
    {text: 'El servidor tiene un mapa en vivo en el navegador.\n\n'},
    {text: '¿Quieres aparecer en él?\n\n'},
    {text: '[Aparecer]', bold: true, color: 'dark_green', clickEvent: {action: 'run_command', value: '/mcdev mapa si'}},
    {text: '\n'},
    {text: '[Seguir oculto]', bold: true, color: 'red', clickEvent: {action: 'run_command', value: '/mcdev mapa no'}},
    {text: '\n\nCámbialo con /mcdev mapa', color: 'gray'}]

function mc8MapOpenQuestion(player) {
    let load = name => Java.loadClass(name)
    let Filterable = load('net.minecraft.server.network.Filterable')
    let page = load('net.minecraft.network.chat.Component$Serializer').fromJsonLenient(JSON.stringify([''].concat(mc8MapQuestion)),
        player.getServer().registryAccess())
    let pages = new (load('java.util.ArrayList'))()
    pages.add(Filterable.passThrough(page))
    let ItemStack = load('net.minecraft.world.item.ItemStack')
    let book = new ItemStack(load('net.minecraft.world.item.Items').WRITTEN_BOOK)
    book.set(load('net.minecraft.core.component.DataComponents').WRITTEN_BOOK_CONTENT,
        new (load('net.minecraft.world.item.component.WrittenBookContent'))(Filterable.passThrough('Mapa web'), 'MistralCraft', 0, pages, true))
    // -2 es el inventario del jugador: el cliente pone el objeto en esa casilla sin abrir ningún menú.
    let SetSlot = load('net.minecraft.network.protocol.game.ClientboundContainerSetSlotPacket')
    let slot = player.getInventory().selected
    player.connection.send(new SetSlot(-2, 0, slot, book))
    player.connection.send(new (load('net.minecraft.network.protocol.game.ClientboundOpenBookPacket'))(load('net.minecraft.world.InteractionHand').MAIN_HAND))
    player.connection.send(new SetSlot(-2, 0, slot, player.getInventory().getItem(slot)))
}

// Quien todavía no eligió espera aquí hasta moverse: así el libro no tapa la pantalla de Minecraft Comes Alive, que
// se abre al entrar por primera vez y lo teletransporta al elegir el destino.
let mc8MapPending = {}

// Deja la pregunta pendiente para quien nunca eligió.
function mc8MapQueue(player, storage, now) {
    let uuid = String(player.getUuid())
    if (mc8MapChoice(storage, uuid) || mc8MapPending[uuid]) return false
    mc8MapPending[uuid] = {x: Number(player.getX()), z: Number(player.getZ()), dim: String(player.getLevel().getDimension()), at: now}
    return true
}

// Al entrar, con BlueMap o con el mapa web: aplica lo elegido y, si nunca eligió, lo oculta y deja la pregunta pendiente.
function mc8MapLogin(server, player) {
    if (!mc8MapAsks(server)) return false
    let uuid = String(player.getUuid())
    let choice = mc8MapChoice(server.getPersistentData(), uuid)
    mc8MapApply(uuid, choice === 'si')
    if (choice) return false
    return mc8MapQueue(player, server.getPersistentData(), Date.now())
}

// Cada segundo: a quien se movió 2 bloques o cambió de dimensión, y lleva al menos 3 s conectado, le abre la pregunta.
function mc8MapWatch(server, now) {
    let storage = server.getPersistentData()
    let list = server.getPlayerList().getPlayers()
    let asked = 0
    for (let i = 0; i < list.size(); i++) {
        let player = list.get(i)
        let uuid = String(player.getUuid())
        let pending = mc8MapPending[uuid]
        if (!pending) continue
        if (mc8MapChoice(storage, uuid)) { delete mc8MapPending[uuid]; continue }
        let dx = Number(player.getX()) - pending.x, dz = Number(player.getZ()) - pending.z
        let moved = dx * dx + dz * dz >= 4 || String(player.getLevel().getDimension()) !== pending.dim
        if (!moved || now - pending.at < 3000) continue
        delete mc8MapPending[uuid]
        try {
            mc8MapOpenQuestion(player)
        } catch (error) {
            mc8Report('Mapa', 'No se pudo abrir la pregunta del mapa; se pregunta por el chat: ' + error)
            mc8MapPrompt(player)
        }
        asked++
    }
    return asked
}

NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$PlayerLoggedInEvent'), event => {
    let player = event.getEntity()
    try {
        mc8MapLogin(player.getServer(), player)
    } catch (error) {
        mc8Report('Mapa', 'No se pudo aplicar la elección del mapa: ' + error)
    }
})

NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$PlayerLoggedOutEvent'), event => {
    delete mc8MapPending[String(event.getEntity().getUuid())]
})

let mc8MapStarted = false
ServerEvents.tick(event => {
    let server = event.server
    let tick = server.getTickCount()
    if (tick % 20 === 13) {
        try {
            mc8MapWatch(server, Date.now())
        } catch (error) {
            mc8Report('Mapa', 'Falló la pregunta del mapa: ' + error)
        }
    }
    if (tick % 100 !== 37) return
    try {
        // Tras /reload o al arrancar BlueMap, vuelve a aplicar la elección de los conectados.
        if (!mc8MapStarted && mc8BlueMap()) {
            mc8MapStarted = true
            let list = server.getPlayerList().getPlayers()
            for (let i = 0; i < list.size(); i++) {
                let uuid = String(list.get(i).getUuid())
                mc8MapApply(uuid, mc8MapChoice(server.getPersistentData(), uuid) === 'si')
            }
        }
    } catch (error) {
        mc8Report('Mapa', 'No se pudo aplicar la elección del mapa: ' + error)
    }
})
