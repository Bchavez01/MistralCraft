// Solo se suscribe al tipo de entidad del ensayo. Las muestras viven un golpe.
let mc8Samples = {}
EntityEvents.beforeHurt('minecraft:wither', event => {
    let boss = event.getEntity()
    let victim = String(boss.getUuid())
    delete mc8Samples[victim]
    let actor = event.getSource().getPlayer()
    if (!actor || actor.isFake()) return
    let state = mc8Motor.read(event.getServer().getPersistentData())
    let pub = state.publications[state.active]
    let uuid = String(actor.getUuid())
    if (!pub || !pub.participants[uuid] || pub.receipts[uuid] || Date.now() >= pub.endsAt) return
    mc8Samples[victim] = {publication: pub.id, actor: uuid, hp: boss.getHealth(),
        tick: event.getServer().getTickCount()}
})

EntityEvents.afterHurt('minecraft:wither', event => {
    let boss = event.getEntity()
    let victim = String(boss.getUuid())
    let sample = mc8Samples[victim]
    delete mc8Samples[victim]
    if (!sample || sample.tick !== event.getServer().getTickCount()) return
    let actor = event.getSource().getPlayer()
    if (!actor || actor.isFake() || String(actor.getUuid()) !== sample.actor) return
    let effective = Math.min(event.getDamage(), sample.hp - Math.max(0, boss.getHealth()))
    mc8Motor.recordHit(event.getServer().getPersistentData(), Date.now(), {
        publication: sample.publication, victim: victim, actor: sample.actor,
        target: 'minecraft:wither', amount: effective
    })
})

EntityEvents.death('minecraft:wither', event => {
    let boss = event.getEntity()
    let victim = String(boss.getUuid())
    delete mc8Samples[victim]
    let server = event.getServer()
    let storage = server.getPersistentData()
    let state = mc8Motor.read(storage)
    let pub = state.publications[state.active]
    if (!pub || !pub.encounters[victim]) return
    let nearby = {}
    let players = server.getPlayerList().getPlayers()
    for (let index = 0; index < players.size(); index++) {
        let player = players.get(index)
        if (player.getLevel() !== boss.getLevel()) continue
        if (player.distanceToSqr(boss.getX(), boss.getY(), boss.getZ()) <= pub.rule.radius * pub.rule.radius) {
            nearby[String(player.getUuid())] = true
        }
    }
    let killer = event.getSource().getPlayer()
    let message = mc8Motor.death(storage, Date.now(), victim, 'minecraft:wither',
        boss.getMaxHealth(), nearby, killer ? String(killer.getUuid()) : '')
    if (message) server.tell(message)
})
