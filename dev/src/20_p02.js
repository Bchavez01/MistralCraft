function mc8BindBoss(target,motor) {
    let mc8Samples = {}
    EntityEvents.beforeHurt(target, event => {
        let boss = event.getEntity()
        let victim = String(boss.getUuid())
        delete mc8Samples[victim]
        let actor = event.getSource().getPlayer()
        if (!actor || actor.isFake()) return
        let pub = motor.peek(event.getServer().getPersistentData())
        let uuid = String(actor.getUuid())
        if (!pub || (!pub.rule.auto && !pub.participants[uuid]) || pub.receipts[uuid] || Date.now() >= pub.endsAt) return
        mc8Samples[victim] = {publication: pub.id, actor: uuid, hp: boss.getHealth(),
            tick: event.getServer().getTickCount()}
    })

    EntityEvents.afterHurt(target, event => {
        let boss = event.getEntity()
        let victim = String(boss.getUuid())
        let sample = mc8Samples[victim]
        delete mc8Samples[victim]
        if (!sample || sample.tick !== event.getServer().getTickCount()) return
        let actor = event.getSource().getPlayer()
        if (!actor || actor.isFake() || String(actor.getUuid()) !== sample.actor || mc8InTour(sample.actor)) return
        let effective = Math.min(event.getDamage(), sample.hp - Math.max(0, boss.getHealth()))
        motor.recordHit(event.getServer().getPersistentData(), Date.now(), {
            publication: sample.publication, victim: victim, actor: sample.actor,
            target: target, amount: effective
        })
    })

    EntityEvents.death(target, event => {
        let boss = event.getEntity()
        let victim = String(boss.getUuid())
        delete mc8Samples[victim]
        let server = event.getServer()
        let storage = server.getPersistentData()
        let state = motor.read(storage)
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
        let message = motor.death(storage, Date.now(), victim, target,
            boss.getMaxHealth(), nearby, killer ? String(killer.getUuid()) : '')
        if (message) server.tell(message)
    })
}

mc8BindBoss('minecraft:wither',mc8Motor)
