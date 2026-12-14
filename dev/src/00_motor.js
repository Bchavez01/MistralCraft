// Motor privado de ensayo. Cada transición opera sobre una copia del NBT global.
function mc8CreateMotor(template, key, prefix) {
    let chapter = mc8Catalog[template].chapter

    function read(storage) {
        let raw = String(storage.getString(key))
        if (!raw) return {version: 1, chapter: chapter, sequence: 0, active: '', publications: {}}
        let state = JSON.parse(raw)
        if (state.version !== 1 || !Number.isSafeInteger(state.sequence) ||
            !state.publications || (state.active && !state.publications[state.active])) {
            throw Error('Estado DEV incompatible. Conservar para revisión.')
        }
        return state
    }

    function transition(storage, now, action) {
        let state = read(storage)
        let publication = state.publications[state.active]
        let expired = publication && publication.endsAt !== null && now >= publication.endsAt
        if (expired) {
            publication.status = 'expired'
            publication.closedAt = publication.endsAt
            state.active = ''
            publication = null
        }
        let result = action(state, publication)
        if (expired || result.changed) storage.putString(key, JSON.stringify(state))
        return result.message
    }

    function reply(message, changed) {
        return {message: message, changed: !!changed}
    }

    function publish(storage, now, requested, actor) {
        return transition(storage, now, function (state, active) {
            let rule = mc8Catalog[template]
            if (requested !== template) return reply('Plantilla no habilitada en DEV.')
            if (rule.chapter !== state.chapter) return reply('Capítulo no habilitado.')
            if (active) return reply('Ya está activa ' + active.id)
            if (rule.limit && state.sequence >= rule.limit) return reply('Límite de publicaciones del capítulo.')
            if (rule.kind === 'obra' && Object.keys(state.publications).some(k => state.publications[k].work)) {
                return reply('Obra adjudicada anteriormente. Revisar el trabajo restante.')
            }
            let id = prefix + (++state.sequence)
            if (state.publications[id]) throw Error('Colisión de publicación.')
            state.publications[id] = {id: id, rule: rule, openedBy: actor, startsAt: now,
                endsAt: rule.hours ? now + rule.hours * 3600000 : null, status: 'active', participants: {},
                encounters: {}, receipts: {}}
            state.active = id
            return reply('Publicada ' + id + ' · ' + template + ' · ensayo C' + chapter + ' simulado.', true)
        })
    }

    function activate(storage, now, id, uuid) {
        return transition(storage, now, function (state, active) {
            if (!active || active.id !== id) return reply('Publicación inactiva.')
            if (active.participants[uuid]) return reply('Activación ya registrada.')
            for (let oldId in state.publications) {
                let old = state.publications[oldId]
                if (old.rule.chapter === active.rule.chapter && old.rule.id === active.rule.id &&
                    old.receipts[uuid] && !active.rule.kind) return reply('Plantilla ya completada en este capítulo.')
            }
            active.participants[uuid] = {at: now}
            return reply('Activación registrada en ' + id, true)
        })
    }

    function recordHit(storage, now, hit) {
        return transition(storage, now, function (state, active) {
            if (!active || active.id !== hit.publication || hit.target !== active.rule.target ||
                !active.participants[hit.actor] || active.receipts[hit.actor] ||
                !(hit.amount > 0 && Number.isFinite(hit.amount))) return reply('')
            let fight = active.encounters[hit.victim]
            if (!fight) {
                fight = {damage: {}, openedAt: now}
                active.encounters[hit.victim] = fight
            }
            if (fight.closedAt !== undefined) return reply('')
            fight.damage[hit.actor] = (fight.damage[hit.actor] || 0) + hit.amount
            return reply('', true)
        })
    }

    function death(storage, now, victim, target, health, nearby, killer) {
        return transition(storage, now, function (state, active) {
            if (!active || target !== active.rule.target || !Number.isFinite(health) || health <= 0) return reply('')
            let fight = active.encounters[victim]
            if (!fight || fight.closedAt !== undefined) return reply('')
            fight.closedAt = now
            fight.lastAttacker = killer
            fight.maxHealth = health
            fight.nearby = nearby
            let count = 0
            for (let uuid in fight.damage) {
                if (!nearby[uuid] || fight.damage[uuid] < health * active.rule.fraction ||
                    active.receipts[uuid]) continue
                active.receipts[uuid] = {at: now, victim: victim, ccSim: active.rule.cc,
                    pgSim: active.rule.pg, type: 'simulated', source: active.rule.id}
                count++
            }
            return reply('P02 · ' + active.id + ' · ' + count + ' acreditaciones simuladas.', true)
        })
    }

    function status(storage, now, id, uuid) {
        return transition(storage, now, function (state) {
            let pub = state.publications[id]
            if (!pub || pub.id !== id) return reply('Publicación desconocida.')
            let receipt = pub.receipts[uuid]
            return reply(pub.id + ' · ' + pub.status + ' · ' + mc8Progress(pub, uuid) +
                (receipt ? receipt.ccSim + ' CC y ' + receipt.pgSim + ' PG simulados' :
                pub.participants[uuid] ? 'participante sin liquidación' : 'sin activar'))
        })
    }

    return {read: read, publish: publish, activate: activate, recordHit: recordHit, death: death,
        status: status, transition: transition}
}

let mc8Motor = mc8CreateMotor('CTR-15', 'mistral_viii_dev_v1', 'DEV-C3-')
let mc8Labs = {}
for (let lab of ['CTR-12', 'CTR-21', 'CTR-52', 'MAG-I-04']) {
    mc8Labs[lab] = mc8CreateMotor(lab, 'mistral_viii_dev_' + lab, 'DEV-' + lab + '-')
}

function mc8ByPublication(id) {
    for (let lab in mc8Labs) {
        if (id.indexOf('DEV-' + lab + '-') === 0) return mc8Labs[lab]
    }
    return mc8Motor
}
