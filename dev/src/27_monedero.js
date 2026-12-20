// Monedero: CC gastables y PG de ranking de cada jugador, y su nombre en la lista del TAB.
// Cada premio entra una sola vez: el recibo queda anotado aquí aunque se reinicie el libro.
function mc8WalletKey(uuid) {
    return 'mistral_viii_dev_monedero_' + uuid
}

function mc8ReadWallet(storage, uuid) {
    let raw = mc8Load(storage, mc8WalletKey(uuid))
    let wallet = raw ? JSON.parse(raw) : {cc: 0, pg: 0, paid: {}, show: ''}
    // earned: CC ganados en total, base del cupo del casino. Antes del casino no se gastaba nada: era igual al saldo.
    if (wallet.earned == null) wallet.earned = wallet.cc
    if (!wallet.chips) wallet.chips = {bought: 0, back: 0}
    if (!wallet.log) wallet.log = []
    return wallet
}

// Devuelve false si ese recibo ya se había pagado.
function mc8Credit(storage, uuid, id, cc, pg) {
    let wallet = mc8ReadWallet(storage, uuid)
    if (wallet.paid[id]) return false
    wallet.paid[id] = 1
    wallet.cc += cc
    wallet.earned += cc
    wallet.pg += pg
    mc8Save(storage, mc8WalletKey(uuid), JSON.stringify(wallet))
    return true
}

// Contratos (decisión del fundador del 18 de diciembre de 2026): sus recibos pagan al monedero. Un recibo de obra crece
// con cada hito, así que se paga la diferencia. receipt.wallet guarda lo ya pagado en el contrato; wallet.paid, lo mismo en
// el monedero, para que nunca se pague dos veces.
let mc8ContractNews = []

function mc8PayContracts(storage, state) {
    for (let id in state.publications) {
        let pub = state.publications[id]
        if (!pub.wallet) continue
        for (let uuid in pub.receipts) {
            let receipt = pub.receipts[uuid]
            let done = receipt.wallet || [0, 0]
            if (done[0] === receipt.ccSim && done[1] === receipt.pgSim) continue
            let wallet = mc8ReadWallet(storage, uuid)
            let key = 'contrato ' + pub.id
            let old = Array.isArray(wallet.paid[key]) ? wallet.paid[key] : [0, 0]
            let cc = Math.max(0, receipt.ccSim - old[0]), pg = Math.max(0, receipt.pgSim - old[1])
            if (cc || pg) {
                wallet.paid[key] = [Math.max(old[0], receipt.ccSim), Math.max(old[1], receipt.pgSim)]
                wallet.cc += cc
                wallet.earned += cc
                wallet.pg += pg
                mc8Save(storage, mc8WalletKey(uuid), JSON.stringify(wallet))
                if (mc8ContractNews.length < 200) mc8ContractNews.push({uuid: uuid, id: pub.id, rule: pub.rule.id, cc: cc, pg: pg})
            }
            receipt.wallet = [receipt.ccSim, receipt.pgSim]
        }
    }
}

// Aviso al ganador y nombre del TAB al día. Quien no está conectado lo ve en /mcdev saldo.
ServerEvents.tick(event => {
    if (!mc8ContractNews.length) return
    let news = mc8ContractNews
    mc8ContractNews = []
    for (let paid of news) {
        try {
            let player = mc8OnlinePlayer(event.server, paid.uuid)
            if (!player) continue
            let card = typeof mc8Cards !== 'undefined' ? mc8Cards[paid.rule] : null
            player.tell('§a[Contrato] §f' + (card ? card.name : paid.rule) + ': +' + paid.cc + ' CC y ' + paid.pg + ' PG en tu monedero')
            player.refreshTabListName()
        } catch (error) {
            mc8Report('Contratos', 'Falló el aviso de pago: ' + error)
        }
    }
})

// 'MAG-3' es el último nivel cobrado de la maestría elegida; 'MAG-0' si todavía no hay ninguno.
function mc8TabName(storage, uuid, name) {
    let wallet = mc8ReadWallet(storage, uuid)
    let title = ''
    if (wallet.show && mc8Books[wallet.show]) {
        let book = mc8ReadBooks(storage, uuid).books[wallet.show]
        if (book) {
            let done = mc8Books[wallet.show].levels.filter(level => book.receipts[wallet.show + '-' + level.name + '-bono'])
            title = ' §6[' + wallet.show + '-' + done.length + ']'
        }
    }
    return name + title + ' §b' + wallet.pg + ' PG'
}

function mc8Balance(storage, uuid) {
    let wallet = mc8ReadWallet(storage, uuid)
    let text = 'Saldo: §e' + wallet.cc + ' CC§r · Prestigio: §b' + wallet.pg + ' PG§r'
    if (wallet.chips.bought || wallet.chips.back) text += '\nCasino: cambiaste ' + wallet.chips.bought + ' CC a fichas y cobraste ' + wallet.chips.back
    return text
}

// Fichas del casino (F4-D02 §06). Son objetos: el casino apuesta lo que el jugador tiene en la mano.
let mc8ChipTypes = [{id: 'kubejs:ficha_roja', value: 10000, name: 'roja'}, {id: 'kubejs:ficha_azul', value: 5000, name: 'azul'},
    {id: 'kubejs:ficha_verde', value: 2000, name: 'verde'}, {id: 'kubejs:ficha_morada', value: 1000, name: 'morada'}]
// Se puede cambiar todo el saldo, en múltiplos de la ficha más pequeña. Decisión del fundador del 18 de diciembre
// de 2026: reemplaza los cupos de F4-D02 §06.
function mc8ChipRoom(storage, wallet) {
    return Math.max(0, Math.floor(wallet.cc / 1000) * 1000)
}

function mc8CountChips(player) {
    let count = {}
    let inventory = player.getInventory()
    for (let slot = 0; slot < inventory.getContainerSize(); slot++) {
        let stack = inventory.getItem(slot)
        if (!stack.isEmpty()) count[String(stack.getId())] = (count[String(stack.getId())] || 0) + Number(stack.getCount())
    }
    return count
}

// Se mueven las fichas en el inventario, sin comandos: un comando lanzado desde otro (/mcdev) espera a que este
// termine, y el recuento no lo vería. Lo que no cabe se descarta y no se cobra.
function mc8GiveChips(player, id, count) {
    let stack = Item.of(id, count)
    player.getInventory().add(stack)
}

function mc8TakeChips(player, id, count) {
    let inventory = player.getInventory()
    for (let slot = 0; slot < inventory.getContainerSize() && count > 0; slot++) {
        let stack = inventory.getItem(slot)
        if (stack.isEmpty() || String(stack.getId()) !== id) continue
        let taken = Math.min(count, Number(stack.getCount()))
        stack.shrink(taken)
        count -= taken
    }
    inventory.setChanged()
}

function mc8ChipsValue(before, after) {
    return mc8ChipTypes.reduce((sum, type) => sum + ((after[type.id] || 0) - (before[type.id] || 0)) * type.value, 0)
}

// '15000' entrega las fichas más grandes posibles; '15000 morada' solo de ese color.
function mc8BuyChips(storage, now, text, uuid, player) {
    let words = text.trim().toLowerCase().split(/\s+/)
    let amount = Number(words[0])
    let only = words[1] ? mc8ChipTypes.filter(type => type.name === words[1])[0] : null
    if (words[1] && !only) return 'Colores: ' + mc8ChipTypes.map(type => type.name).join(', ')
    let unit = only ? only.value : 1000
    if (!(amount >= 1000 && amount % unit === 0)) return 'Escribe una cantidad de CC múltiplo de ' + unit + ', desde 1000'
    let wallet = mc8ReadWallet(storage, uuid)
    let room = mc8ChipRoom(storage, wallet)
    if (amount > room) return 'Tu saldo alcanza para ' + room + ' CC en fichas'
    let give = [], left = amount
    for (let type of only ? [only] : mc8ChipTypes) {
        let count = Math.floor(left / type.value)
        if (count) give.push({type: type, count: count})
        left -= count * type.value
    }
    let stacks = give.reduce((sum, entry) => sum + Math.ceil(entry.count / 64), 0)
    if (mc8FreeSlots(player) < stacks) return 'Deja ' + stacks + ' huecos libres en el inventario y repite la orden'
    let before = mc8CountChips(player)
    for (let entry of give) mc8GiveChips(player, entry.type.id, entry.count)
    let given = mc8ChipsValue(before, mc8CountChips(player))
    if (given <= 0) return 'No se pudieron entregar las fichas. Tu saldo no cambió.'
    wallet.cc -= given
    wallet.chips.bought += given
    wallet.log.push({at: now, kind: 'fichas', cc: given})
    mc8Save(storage, mc8WalletKey(uuid), JSON.stringify(wallet))
    console.info('[Mistral Casino] ' + String(player.getGameProfile().getName()) + ' cambió ' + given + ' CC a fichas')
    return 'Cambiaste §e' + given + ' CC§r a fichas: ' + give.map(entry => entry.count + ' ' + entry.type.name).join(', ') +
        '. Saldo: ' + wallet.cc + ' CC'
}

// Devuelve CC por todas las fichas del inventario, también las ganadas. Decisión del fundador del 18 de diciembre de
// 2026: sin el tope de capital de F4-D02 §06 mientras se estudia la inflación. bought y back miden el flujo del casino.
function mc8CashChips(storage, now, uuid, player) {
    let wallet = mc8ReadWallet(storage, uuid)
    let before = mc8CountChips(player)
    let take = mc8ChipTypes.filter(type => before[type.id]).map(type => ({type: type, count: before[type.id]}))
    if (!take.length) return 'No llevas fichas'
    for (let entry of take) mc8TakeChips(player, entry.type.id, entry.count)
    let taken = -mc8ChipsValue(before, mc8CountChips(player))
    if (taken <= 0) return 'No se pudieron retirar las fichas. Tu saldo no cambió.'
    wallet.cc += taken
    wallet.chips.back += taken
    wallet.log.push({at: now, kind: 'cobro', cc: taken})
    mc8Save(storage, mc8WalletKey(uuid), JSON.stringify(wallet))
    console.info('[Mistral Casino] ' + String(player.getGameProfile().getName()) + ' cobró ' + taken + ' CC en fichas')
    return 'Cobraste §e' + taken + ' CC§r. Saldo: ' + wallet.cc + ' CC'
}

function mc8ChooseTitle(storage, now, text, uuid, player) {
    let code = text.trim().toUpperCase()
    let books = mc8ReadBooks(storage, uuid).books
    if (code !== 'NINGUNO' && !books[code]) {
        return 'Escribe una maestría que tengas activa (' + (Object.keys(books).join(', ') || 'ninguna todavía') + ') o «ninguno»'
    }
    let wallet = mc8ReadWallet(storage, uuid)
    wallet.show = code === 'NINGUNO' ? '' : code
    mc8Save(storage, mc8WalletKey(uuid), JSON.stringify(wallet))
    player.refreshTabListName()
    return wallet.show ? 'En el TAB se muestra ' + mc8Books[code].name : 'El TAB ya no muestra maestría'
}

NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$TabListNameFormat'), event => {
    let player = event.getEntity()
    try {
        event.setDisplayName(Java.loadClass('net.minecraft.network.chat.Component').literal(mc8TabName(
            player.getServer().getPersistentData(), String(player.getUuid()), String(player.getGameProfile().getName()))))
    } catch (error) {
        mc8Report('Libros', 'Falló el nombre en el TAB: ' + error)
    }
})
