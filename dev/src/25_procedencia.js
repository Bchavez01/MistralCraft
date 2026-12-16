// Minería: cuenta bloques extraídos por el jugador que nadie había colocado.
// Las menas, la piedra y la pizarra que coloca un jugador quedan marcadas por chunk en los datos del mundo. Una marca
// impide que el bloque cuente y se borra al romperlo. Los pistones la trasladan. No se recorre ni se carga ningún chunk.
// No se conocen los bloques colocados antes de instalar esto, ni los que mueven las contraptions de Create.
let mc8Mined = {}
let mc8MineTotals = {}
let mc8Pistons = {}

// Clave del chunk y posición compacta dentro de él.
function mc8Spot(dim, x, y, z) {
    return {key: 'mistral_viii_dev_puestos_' + dim + '_' + (x >> 4) + '_' + (z >> 4),
        mark: ((y + 2048) * 256 + (x & 15) * 16 + (z & 15)).toString(36)}
}

function mc8IsPlaced(storage, spot) {
    return storage.contains(spot.key) && mc8Load(storage, spot.key).indexOf(',' + spot.mark + ',') >= 0
}

function mc8SetPlaced(storage, spot, placed) {
    if (mc8IsPlaced(storage, spot) === placed) return
    let text = storage.contains(spot.key) ? mc8Load(storage, spot.key) : ','
    text = placed ? text + spot.mark + ',' : text.replace(',' + spot.mark + ',', ',')
    mc8Save(storage, spot.key, text)
    // mc8Load trata una clave vacía como un estado dañado: sin marcas, se elimina.
    if (text === ',') storage.remove(spot.key)
}

function mc8BlockSpot(block) {
    let pos = block.getPos()
    let spot = {level: block.getLevel(), id: String(block.getId()), x: Number(pos.getX()), y: Number(pos.getY()), z: Number(pos.getZ())}
    spot.dim = String(spot.level.getDimension())
    return spot
}

// Un jugador, o una máquina en su nombre, colocó un bloque.
function mc8MarkPlaced(block) {
    if (!mc8Traced[String(block.getId())]) return
    let at = mc8BlockSpot(block)
    mc8SetPlaced(at.level.getServer().getPersistentData(), mc8Spot(at.dim, at.x, at.y, at.z), true)
}

// El evento llega antes de romper el bloque y otro mod puede cancelarlo: se confirma al tick siguiente.
function mc8MineBlock(player, block) {
    if (!mc8Traced[String(block.getId())]) return
    let at = mc8BlockSpot(block)
    let storage = at.level.getServer().getPersistentData()
    at.spot = mc8Spot(at.dim, at.x, at.y, at.z)
    at.placed = mc8IsPlaced(storage, at.spot)
    at.uuid = mc8ServerPlayer(player) ? String(player.getUuid()) : ''
    at.tick = at.level.getServer().getTickCount()
    if (at.placed || (at.uuid && mc8Wants(storage, at.uuid, 'event:mine'))) mc8Mined[at.dim + ' ' + at.x + ' ' + at.y + ' ' + at.z] = at
}

function mc8MineTick(server) {
    let tick = server.getTickCount()
    let storage = server.getPersistentData()
    for (let key of Object.keys(mc8Mined)) {
        let at = mc8Mined[key]
        if (at.tick >= tick) continue
        delete mc8Mined[key]
        if (String(at.level.getBlock(at.x, at.y, at.z).getId()) === at.id) continue
        if (at.placed) {
            mc8SetPlaced(storage, at.spot, false)
            continue
        }
        if (!mc8MineTotals[at.uuid]) mc8MineTotals[at.uuid] = {}
        mc8MineTotals[at.uuid][at.id] = (mc8MineTotals[at.uuid][at.id] || 0) + 1
    }
    // El libro se guarda una vez por segundo, no por cada bloque.
    if (tick % 20 !== 0) return
    let totals = mc8MineTotals
    mc8MineTotals = {}
    for (let uuid in totals) {
        let counters = []
        for (let id in totals[uuid]) {
            counters = counters.concat(mc8BookEvent(storage, uuid, {on: 'mine', id: id, key: id, mineral: mc8MineralOf[id] || id, amount: totals[uuid][id]}))
        }
        let player = mc8OnlinePlayer(server, uuid)
        if (player) mc8ShowCounters(player, counters)
    }
}

ServerEvents.tick(event => {
    try {
        mc8MineTick(event.server)
    } catch (error) {
        mc8Report('Libros', 'Falló el registro de minería: ' + error)
    }
})

// Antes de mover: se anotan los bloques que empujará el pistón si alguno está marcado.
function mc8PistonStart(event) {
    let level = event.getLevel()
    if (level.isClientSide() || event.isCanceled()) return
    let storage = level.getServer().getPersistentData()
    let dim = String(level.getDimension())
    let pos = event.getPos()
    let x = Number(pos.getX()), z = Number(pos.getZ())
    let near = false
    for (let dx = -16; dx <= 16; dx += 16) {
        for (let dz = -16; dz <= 16; dz += 16) if (storage.contains(mc8Spot(dim, x + dx, 0, z + dz).key)) near = true
    }
    if (!near) return
    let helper = event.getStructureHelper()
    if (!helper || !helper.resolve()) return
    let way = helper.getPushDirection()
    let list = helper.getToPush()
    let blocks = []
    for (let index = 0; index < list.size(); index++) {
        let at = list.get(index)
        let block = {x: Number(at.getX()), y: Number(at.getY()), z: Number(at.getZ())}
        block.id = String(level.getBlock(block.x, block.y, block.z).getId())
        block.placed = mc8IsPlaced(storage, mc8Spot(dim, block.x, block.y, block.z))
        blocks.push(block)
    }
    if (!blocks.some(block => block.placed)) return
    mc8Pistons[dim + ' ' + pos.toShortString()] = {blocks: blocks, way: [Number(way.getStepX()), Number(way.getStepY()), Number(way.getStepZ())]}
}

// Después: un pistón que no arrastra deja todos los bloques en su sitio.
function mc8PistonEnd(event) {
    let level = event.getLevel()
    if (level.isClientSide()) return
    let dim = String(level.getDimension())
    let key = dim + ' ' + event.getPos().toShortString()
    let move = mc8Pistons[key]
    if (!move) return
    delete mc8Pistons[key]
    if (move.blocks.every(block => String(level.getBlock(block.x, block.y, block.z).getId()) === block.id)) return
    let storage = level.getServer().getPersistentData()
    let placed = move.blocks.filter(block => block.placed)
    for (let block of placed) mc8SetPlaced(storage, mc8Spot(dim, block.x, block.y, block.z), false)
    for (let block of placed) {
        mc8SetPlaced(storage, mc8Spot(dim, block.x + move.way[0], block.y + move.way[1], block.z + move.way[2]), true)
    }
}
