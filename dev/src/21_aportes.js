function mc8Result(message, changed) {
    return {message: message || '', changed: !!changed}
}

function mc8Receipt(pub, uuid, now, cc, pg, source) {
    if (!pub.receipts[uuid]) pub.receipts[uuid] = {at: now, ccSim: cc, pgSim: pg, source: source, type: 'simulated'}
}

function mc8Progress(pub, uuid) {
    let p = pub.participants[uuid] || {}
    if (pub.rule.id === 'CTR-01') {
        return pub.rule.biome + ' · ganadores ' + Object.keys(pub.receipts).length + '/' + pub.rule.winners + ' · ' +
            (pub.tied ? 'empate en revisión: ' + pub.tied.map(person => person.name).join(', ') + ' · ' : '')
    }
    if (pub.rule.id === 'CTR-12') return 'Global ' + (pub.total || 0) + '/200 · tú ' + (p.units || 0) + '/40 · '
    if (pub.rule.id === 'CTR-21') return 'Fabricados ' + (p.units || 0) + '/64 · '
    if (pub.rule.id === 'MAG-I-04') {
        return ['ars', 'iron'].map(route => {
            let track = (p.routes || {})[route] || {casts: 0, spells: {}}
            return route + ' ' + track.casts + '/20 (' + Object.keys(track.spells).length + '/3 distintos)'
        }).join(' · ') + ' · '
    }
    if (pub.rule.id === 'CTR-52') {
        let work = pub.work || {stages: [], owner: ''}
        return 'Tu UUID ' + uuid + ' · postulaciones ' + Object.keys(pub.bids || {}).join(', ') +
            ' · responsable ' + (work.owner || 'pendiente') + ' · hitos ' + work.stages.length + '/4 · '
    }
    return ''
}

function mc8CountKill(storage, now, uuid, victim) {
    return mc8Labs['CTR-12'].transition(storage, now, (state, pub) => {
        if (!pub || !pub.participants[uuid]) return mc8Result()
        let p = pub.participants[uuid]
        if (pub.encounters[victim] || (p.units || 0) >= pub.rule.cap) return mc8Result()
        pub.encounters[victim] = {actor: uuid, at: now}
        p.units = (p.units || 0) + 1
        pub.total = (pub.total || 0) + 1
        if (pub.total === pub.rule.goal) {
            for (let actor in pub.participants) {
                let units = pub.participants[actor].units || 0
                if (units >= pub.rule.min) mc8Receipt(pub, actor, now, units * pub.rule.ccPerKill,
                    Math.floor(units / pub.rule.killsPerPg), pub.id)
            }
            pub.status = 'completed'
            pub.closedAt = now
            state.active = ''
            return mc8Result('Meta de 200 alcanzada. Recibos simulados disponibles.', true)
        }
        return mc8Result('', true)
    })
}

function mc8CountCraft(storage, now, uuid, count) {
    return mc8Labs['CTR-21'].transition(storage, now, (state, pub) => {
        if (!pub || !pub.participants[uuid] || pub.receipts[uuid] ||
            !Number.isSafeInteger(count) || count < 1) return mc8Result()
        let p = pub.participants[uuid]
        p.units = Math.min(pub.rule.goal, (p.units || 0) + count)
        if (!p.batches) p.batches = []
        p.batches.push({at: now, output: count})
        if (p.units === pub.rule.goal) {
            mc8Receipt(pub, uuid, now, pub.rule.cc, pub.rule.pg, pub.rule.target)
            return mc8Result('64 engranajes personales. Recibo simulado disponible.', true)
        }
        return mc8Result('', true)
    })
}

function mc8ServerPlayer(actor) {
    return actor && !actor.getLevel().isClientSide() && actor.isPlayer() && !actor.isFake()
}

EntityEvents.death('minecraft:zombie', event => {
    let actor = event.getSource().getPlayer()
    if (!mc8ServerPlayer(actor)) return
    if (!mc8Labs['CTR-12'].accepts(event.getServer().getPersistentData(), Date.now(), String(actor.getUuid()))) return
    let message = mc8CountKill(event.getServer().getPersistentData(), Date.now(),
        String(actor.getUuid()), String(event.getEntity().getUuid()))
    if (message) event.getServer().tell(message)
})

ItemEvents.crafted('create:cogwheel', event => {
    let actor = event.getEntity()
    if (!mc8ServerPlayer(actor)) return
    if (!mc8Labs['CTR-21'].accepts(event.getServer().getPersistentData(), Date.now(), String(actor.getUuid()))) return
    let message = mc8CountCraft(event.getServer().getPersistentData(), Date.now(), String(actor.getUuid()),
        Number(event.getItem().getCount()))
    if (message) actor.tell(message)
})
