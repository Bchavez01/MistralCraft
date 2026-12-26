// Página de rendimiento del servidor. Pedido del fundador del 22 de diciembre de 2026, al quitar BlueMap: el servidor
// escribe web/estado.json cada 5 s y la página web/index.html lo muestra. Las dos se sirven con Python en el puerto 8100
// (ver PROGRESS). TPS, MSPT, CPU y recolección de memoria salen de spark, el perfilador instalado; sin spark, de
// Minecraft y OSHI. La RAM y el tiempo encendido salen de OSHI, la librería que Minecraft trae para sus informes.
// Publica nick y skin de los conectados. Posiciones solo con el mapa web encendido y de quienes eligieron aparecer
// (mc8WebMapStatus en 29_mapa.js).
let mc8WebFile = 'web/estado.json'
let mc8WebHistory = []
let mc8WebDims = []
let mc8WebLastPoint = 0
let mc8WebFailed = false
let mc8WebSparkFailed = false
let mc8Sys = null
let mc8SparkClass

// Skin de cada jugador. En modo sin conexión el servidor no sabe la cara de nadie; SkinRestorer deja la skin en el
// perfil del jugador (propiedad «textures», JSON en base64). Se publica solo el código de la textura de
// textures.minecraft.net, y la página recorta la cara. Sin skin o con otra dirección, se deja vacío.
let mc8B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
function mc8Base64(text) {
    let out = '', acc = 0, bits = 0
    for (let i = 0; i < text.length; i++) {
        let c = mc8B64.indexOf(text.charAt(i))
        if (c < 0) continue
        acc = (acc << 6) | c
        bits += 6
        if (bits >= 8) {
            bits -= 8
            out += String.fromCharCode((acc >> bits) & 255)
            acc &= (1 << bits) - 1
        }
    }
    return out
}
function mc8SkinData(player) {
    let found = player.getGameProfile().getProperties().get('textures').iterator()
    if (!found.hasNext()) return null
    let prop = found.next()
    let value = String(typeof prop.value === 'function' ? prop.value() : prop.getValue())
    return JSON.parse(mc8Base64(value)).textures.SKIN
}

function mc8SkinHash(player) {
    try {
        let skin = mc8SkinData(player)
        if (!skin) return ''
        let match = /^https?:\/\/textures\.minecraft\.net\/texture\/([0-9a-f]{16,128})$/.exec(String(skin.url))
        return match ? match[1] : ''
    } catch (error) {
        return ''
    }
}

// Modelo de brazos finos (Alex): la página dibuja el cuerpo entero con brazos de 3 píxeles.
function mc8SkinSlim(player) {
    try {
        let skin = mc8SkinData(player)
        return !!skin && !!skin.metadata && String(skin.metadata.model) === 'slim'
    } catch (error) {
        return false
    }
}

function mc8WebPlayers(server) {
    let list = server.getPlayerList().getPlayers()
    let players = []
    for (let i = 0; i < list.size(); i++) {
        let player = list.get(i)
        let entry = {name: String(player.getGameProfile().getName())}
        let skin = mc8SkinHash(player)
        if (skin) entry.skin = skin
        players.push(entry)
    }
    players.sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1)
    return players
}

function mc8Round(value, digits) {
    let factor = Math.pow(10, digits === undefined ? 1 : digits)
    return Math.round(Number(value) * factor) / factor
}

// La API de spark, o null. Si el mod no está, no se vuelve a buscar; si todavía no arrancó, se reintenta.
function mc8SparkApi() {
    if (mc8SparkClass === undefined) {
        try {
            mc8SparkClass = Java.loadClass('me.lucko.spark.api.SparkProvider')
        } catch (error) {
            mc8SparkClass = null
        }
    }
    if (!mc8SparkClass || typeof mc8SparkClass.get !== 'function') return null
    try {
        return mc8SparkClass.get()
    } catch (error) {
        return null
    }
}

// Cifras de spark: TPS en cuatro ventanas, MSPT del último minuto, CPU del proceso y de la máquina (spark ya las da
// como fracción de toda la máquina) y la recolección de memoria de Java.
function mc8SparkStats(spark, status) {
    let window = name => Java.loadClass('me.lucko.spark.api.statistic.StatisticWindow$' + name)
    let T = window('TicksPerSecond'), M = window('MillisPerTick'), C = window('CpuUsage')
    let tps = spark.tps()
    if (tps) status.tps = {s10: mc8Round(tps.poll(T.SECONDS_10)), m1: mc8Round(tps.poll(T.MINUTES_1)),
        m5: mc8Round(tps.poll(T.MINUTES_5)), m15: mc8Round(tps.poll(T.MINUTES_15))}
    let mspt = spark.mspt()
    if (mspt) {
        let recent = mspt.poll(M.SECONDS_10), minute = mspt.poll(M.MINUTES_1)
        status.mspt = {media: mc8Round(recent.mean()), mediana: mc8Round(minute.median()), p95: mc8Round(minute.percentile95th()),
            max: mc8Round(minute.max())}
    }
    status.cpu = {proceso: mc8Round(spark.cpuProcess().poll(C.SECONDS_10) * 100), sistema: mc8Round(spark.cpuSystem().poll(C.SECONDS_10) * 100),
        proceso15: mc8Round(spark.cpuProcess().poll(C.MINUTES_15) * 100)}
    let gc = []
    let collectors = spark.gc().values().iterator()
    while (collectors.hasNext()) {
        let collector = collectors.next()
        gc.push({nombre: String(collector.name()), veces: Number(collector.totalCollections()), msMedio: mc8Round(collector.avgTime()),
            cadaS: mc8Round(Number(collector.avgFrequency()) / 1000, 0)})
    }
    status.gc = gc
    status.fuente = 'spark'
}

// Sin spark: el promedio de Minecraft de los últimos 100 ticks.
function mc8VanillaStats(server, status) {
    let mspt = Number(server.getAverageTickTimeNanos()) / 1000000
    let rate = Number(server.tickRateManager().tickrate())
    status.tps = {s10: mc8Round(Math.min(rate, mspt > 0 ? 1000 / mspt : rate))}
    status.mspt = {media: mc8Round(mspt)}
    status.fuente = 'minecraft'
}

// RAM del proceso, RAM de la máquina y tiempo encendido con OSHI; la CPU solo si spark no la dio. Si OSHI falla una vez,
// se deja de intentar.
function mc8OshiStats(status) {
    if (mc8Sys === false) return
    try {
        if (!mc8Sys) {
            let info = new (Java.loadClass('oshi.SystemInfo'))()
            let os = info.getOperatingSystem()
            mc8Sys = {os: os, cores: Number(info.getHardware().getProcessor().getLogicalProcessorCount()),
                total: Number(info.getHardware().getMemory().getTotal()), prev: os.getCurrentProcess()}
        }
        let process = mc8Sys.os.getCurrentProcess()
        // La carga del proceso suma todos los núcleos: se divide para dar el porcentaje de la máquina.
        if (!status.cpu) status.cpu = {proceso: mc8Round(Math.min(1, Number(process.getProcessCpuLoadBetweenTicks(mc8Sys.prev)) / mc8Sys.cores) * 100)}
        status.ram = {usada: Number(process.getResidentSetSize()), total: mc8Sys.total}
        status.nucleos = mc8Sys.cores
        status.encendido = Number(process.getUpTime())
        mc8Sys.prev = process
    } catch (error) {
        mc8Sys = false
        mc8Report('Web', 'No se pudo leer CPU y RAM: ' + error)
    }
}

// Chunks cargados, entidades y jugadores por dimensión, solo de las que tienen algo cargado. Contar entidades recorre
// la lista de cada mundo: por eso se hace cada 30 s y no en cada escritura.
// Jugadores: en KubeJS real level.players es el campo List de ServerLevel y tapa al método players() (25 de diciembre
// de 2026: «Cannot call property players… it is "object"», y la tabla de mundos quedaba vacía). Se cuentan desde la
// lista de conectados con player.getLevel().getDimension(), lo mismo que usan maestrías y contratos. Si no se puede
// leer la dimensión de alguien, la columna queda en null (la página pone «—») y se avisa una vez: no se inventa un 0.
let mc8WebDimPlayersFailed = false

function mc8WebPlayersByDim(server) {
    let counts = {}
    let list = server.getPlayerList().getPlayers()
    for (let i = 0; i < list.size(); i++) {
        let dim = String(list.get(i).getLevel().getDimension())
        counts[dim] = (counts[dim] || 0) + 1
    }
    return counts
}

function mc8WebDimensions(server) {
    let dims = []
    let byDim = null
    try {
        byDim = mc8WebPlayersByDim(server)
        mc8WebDimPlayersFailed = false
    } catch (error) {
        if (!mc8WebDimPlayersFailed) mc8Report('Web', 'No se pudo leer la dimensión de los conectados: ' + error)
        mc8WebDimPlayersFailed = true
    }
    let levels = server.getAllLevels().iterator()
    while (levels.hasNext()) {
        let level = levels.next()
        let chunks = Number(level.getChunkSource().getLoadedChunksCount())
        if (!chunks) continue
        let entities = 0
        let all = level.getAllEntities().iterator()
        while (all.hasNext()) {
            all.next()
            entities++
        }
        let id = String(level.getDimension())
        dims.push({id: id, chunks: chunks, entidades: entities, jugadores: byDim ? (byDim[id] || 0) : null})
    }
    dims.sort((a, b) => b.chunks - a.chunks)
    return dims
}

function mc8WebStatus(server, now) {
    let status = {at: now, jugadores: Number(server.getPlayerCount()), max: Number(server.getMaxPlayers())}
    let spark = mc8SparkApi()
    if (spark) {
        try {
            mc8SparkStats(spark, status)
        } catch (error) {
            delete status.tps
            delete status.mspt
            delete status.cpu
            delete status.gc
            if (!mc8WebSparkFailed) mc8Report('Web', 'No se pudieron leer las cifras de spark; se usan las de Minecraft: ' + error)
            mc8WebSparkFailed = true
        }
    }
    if (!status.tps) mc8VanillaStats(server, status)
    mc8OshiStats(status)
    try {
        let map = mc8MapGuard(server, status, now)
        if (map) status.mapa = map
    } catch (error) {
        mc8Report('Mapa', 'Falló el protocolo de rendimiento del mapa: ' + error)
    }
    try {
        let live = mc8WebMapStatus(server)
        if (live) status.mapaWeb = live
    } catch (error) {
        mc8Report('Mapa', 'No se pudieron publicar las posiciones del mapa web: ' + error)
    }
    // Un punto del historial cada 30 s, la última hora. El historial vive en memoria y empieza de nuevo al reiniciar.
    if (!mc8WebLastPoint || now - mc8WebLastPoint >= 30000) {
        mc8WebLastPoint = now
        try {
            mc8WebDims = mc8WebDimensions(server)
        } catch (error) {
            if (mc8WebDims !== null) mc8Report('Web', 'No se pudieron contar chunks y entidades: ' + error)
            mc8WebDims = null
        }
        mc8WebHistory.push({t: now, tps: status.tps.s10, mspt: status.mspt.media, cpu: status.cpu ? status.cpu.proceso : null, jugadores: status.jugadores})
        if (mc8WebHistory.length > 120) mc8WebHistory.shift()
    }
    status.dimensiones = mc8WebDims || []
    status.conectados = mc8WebPlayers(server)
    status.historia = mc8WebHistory
    return status
}

// ¿Servidor dedicado? En KubeJS real isDedicatedServer no llega como función (el 22 de diciembre de 2026 /mcdev web
// respondió «sin método» y la página nunca se escribió): se prueba la propiedad y, si no, la clase del servidor.
let mc8WebDedicatedCache

function mc8WebDedicated(server) {
    if (mc8WebDedicatedCache !== undefined) return mc8WebDedicatedCache
    let result = false
    try {
        if (typeof server.isDedicatedServer === 'function') result = !!server.isDedicatedServer()
        else if (typeof server.dedicatedServer === 'boolean') result = server.dedicatedServer
        else result = server instanceof Java.loadClass('net.minecraft.server.dedicated.DedicatedServer')
    } catch (error) {
        result = false
    }
    mc8WebDedicatedCache = result
    return result
}

// Diagnóstico para /mcdev web: escrituras logradas desde el arranque y último error.
let mc8WebWrites = 0
let mc8WebError = ''

function mc8WebTick(server, now) {
    let status = mc8WebStatus(server, now || Date.now())
    try {
        let JsonIO = Java.loadClass('dev.latvian.mods.kubejs.util.JsonIO')
        JsonIO.write(mc8WebFile, JsonIO.parseRaw(JSON.stringify(status)))
        mc8WebFailed = false
        mc8WebWrites++
        return true
    } catch (error) {
        mc8WebError = String(error)
        if (!mc8WebFailed) mc8Report('Web', 'No se pudo escribir ' + mc8WebFile + ': ' + error)
        mc8WebFailed = true
        return false
    }
}

// /mcdev web: escribe al tiro y cuenta qué pasó, para revisar el servidor sin leer los logs.
function mc8WebCheck(server) {
    let lines = []
    lines.push('Servidor dedicado: ' + (mc8WebDedicated(server) ? 'sí' : 'no') + ' · escrituras desde el arranque: ' + mc8WebWrites)
    let ok = false
    try {
        ok = mc8WebTick(server)
    } catch (error) {
        mc8WebError = String(error)
    }
    lines.push(ok ? 'Escritura: bien' : 'Escritura: falló · ' + mc8WebError)
    try {
        // java.nio no pasa el filtro de clases de KubeJS: se relee por el mismo camino que la escritura.
        let back = Java.loadClass('dev.latvian.mods.kubejs.util.JsonIO').read(mc8WebFile)
        lines.push('KubeJS lo lee: ' + (back ? 'sí' : 'no'))
    } catch (error) {
        lines.push('KubeJS no lo lee: ' + error)
    }
    lines.push('spark: ' + (mc8SparkApi() ? 'sí' : 'no'))
    return lines.join('\n')
}

ServerEvents.tick(event => {
    let server = event.server
    // Solo en el servidor dedicado: en un mundo local de un jugador no hay página que servir.
    if (server.getTickCount() % 100 !== 37 || !mc8WebDedicated(server)) return
    try {
        mc8WebTick(server)
    } catch (error) {
        mc8Report('Web', 'Falló la página de rendimiento: ' + error)
    }
})
