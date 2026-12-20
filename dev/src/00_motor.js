// Minecraft no guarda textos NBT de más de 65.535 bytes. Un texto largo se reparte en partes de
// 20.000 caracteres (3 bytes como máximo cada uno) y la clave principal conserva una cabecera.
let mc8PartSize = 20000
let mc8PartHeader = /^#mc8:(\d+):(\d+):(\d+)$/

function mc8Load(storage, key) {
    let raw = String(storage.getString(key))
    if (!raw) {
        if (storage.contains(key)) throw Error('Estado vacío en ' + key + '. Restaurar una copia del mundo.')
        return ''
    }
    let header = mc8PartHeader.exec(raw)
    if (!header) return raw
    let text = ''
    for (let part = 0; part < Number(header[1]); part++) text += String(storage.getString(key + '#' + part))
    if (text.length !== Number(header[2])) throw Error('Estado incompleto en ' + key + '. Restaurar una copia del mundo.')
    return text
}

function mc8Save(storage, key, text) {
    let previous = mc8PartHeader.exec(String(storage.getString(key)))
    let oldParts = previous ? Number(previous[1]) : 0
    let parts = text.length > mc8PartSize ? Math.ceil(text.length / mc8PartSize) : 0
    for (let part = 0; part < parts; part++) {
        storage.putString(key + '#' + part, text.substring(part * mc8PartSize, (part + 1) * mc8PartSize))
    }
    for (let part = parts; part < oldParts; part++) storage.putString(key + '#' + part, '')
    // La revisión cambia en cada guardado para que peek detecte el cambio sin leer las partes.
    let revision = previous ? Number(previous[3]) + 1 : 1
    storage.putString(key, parts ? '#mc8:' + parts + ':' + text.length + ':' + revision : text)
}

// Motor privado de ensayo. Cada transición opera sobre una copia del NBT global.
function mc8CreateMotor(template, key, prefix) {
    let chapter = mc8Catalog[template].chapter

    let seenRaw = null
    let seenActive = null

    function read(storage) {
        let raw = mc8Load(storage, key)
        if (!raw) return {version: 1, chapter: chapter, sequence: 0, active: '', publications: {}}
        let state = JSON.parse(raw)
        if (state.version !== 1 || !Number.isSafeInteger(state.sequence) ||
            !state.publications || (state.active && !state.publications[state.active])) {
            throw Error('Estado DEV incompatible. Conservar para revisión.')
        }
        return state
    }

    // Copia de solo lectura de la publicación activa. Evita releer el historial en cada evento.
    function peek(storage) {
        let raw = String(storage.getString(key))
        if (raw !== seenRaw) {
            let state = read(storage)
            seenActive = state.active ? state.publications[state.active] : null
            seenRaw = raw
        }
        return seenActive
    }

    function accepts(storage, now, uuid) {
        let pub = peek(storage)
        return !!pub && (pub.endsAt === null || now < pub.endsAt) && !!pub.participants[uuid]
    }

    function transition(storage, now, action) {
        let state = read(storage)
        let publication = state.publications[state.active]
        let expired = publication && publication.endsAt !== null && now >= publication.endsAt
        if (expired) {
            if (publication.rule.kind === 'ranking') mc8SettleRanking(state,publication,publication.endsAt,null,true)
            else publication.status = 'expired'
            publication.closedAt = publication.endsAt
            state.active = ''
            publication = null
        }
        let result = action(state, publication)
        if (expired || result.changed) {
            mc8PayContracts(storage, state)
            mc8Save(storage, key, JSON.stringify(state))
        }
        return result.message
    }

    function reply(message, changed) {
        return {message: message, changed: !!changed}
    }

    function publish(storage, now, requested, actor, variant) {
        return transition(storage, now, function (state, active) {
            let rule = JSON.parse(JSON.stringify(mc8Catalog[template]))
            if (requested !== template) return reply('Plantilla no habilitada en DEV.')
            if (rule.chapter !== state.chapter) return reply('Capítulo no habilitado.')
            if (active) return reply('Ya está activa ' + active.id)
            if (rule.kind === 'ranking' || template === 'CTR-01') {
                for (let candidate in mc8Labs) {
                    if (candidate !== 'CTR-01' && mc8Catalog[candidate].kind !== 'ranking') continue
                    let history = candidate === template ? state : mc8Labs[candidate].read(storage)
                    let latest = history.publications['DEV-' + candidate + '-' + history.sequence]
                    if (latest && now - latest.startsAt < 48 * 3600000) return reply('Deben pasar 48 h entre carreras.')
                }
            }
            if (rule.limit && state.sequence >= rule.limit) return reply('Límite de publicaciones del capítulo.')
            if (rule.kind === 'obra' && Object.keys(state.publications).some(k => state.publications[k].work)) {
                return reply('Obra adjudicada anteriormente. Revisar el trabajo restante.')
            }
            if (rule.signal === 'point') {
                if (!variant || !variant.point) return reply('Publica el destino con /mcdev frontera aqui.')
                rule.point = variant.point
            } else if (rule.kind === 'consejo') {
                if (!variant || !variant.biome) return reply('Publica el bioma con /mcdev consejo aqui.')
                rule.biome = variant.biome
            } else if (variant) {
                rule.biome = variant.biome
                rule.hours = variant.minutes / 60
            }
            let id = prefix + (++state.sequence)
            if (state.publications[id]) throw Error('Colisión de publicación.')
            // wallet: sus recibos pagan al monedero (decisión del fundador del 18 de diciembre de 2026). MAG-I-04 es el
            // ensayo del desafío del libro de Magia, que ya lo paga. Las publicaciones anteriores quedan simuladas.
            let wallet = template !== 'MAG-I-04'
            state.publications[id] = {id: id, rule: rule, openedBy: actor, startsAt: now,
                endsAt: rule.hours ? now + Math.round(rule.hours * 3600000) : null, status: 'active', participants: {},
                encounters: {}, receipts: {}, wallet: wallet}
            state.active = id
            return reply('Publicada ' + id + ' · ' + template + ' · ensayo C' + chapter + (wallet ? ' · paga al monedero.' : ' simulado.'), true)
        })
    }

    function activate(storage, now, id, uuid) {
        return transition(storage, now, function (state, active) {
            if (!active || active.id !== id) return reply('Publicación inactiva.')
            if (active.rule.auto) return reply('Este contrato no requiere activación: ya participas.')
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
                (!active.rule.auto && !active.participants[hit.actor]) || active.receipts[hit.actor] ||
                !(hit.amount > 0 && Number.isFinite(hit.amount))) return reply('')
            if (active.rule.auto && !active.participants[hit.actor]) {
                if (Object.keys(state.publications).some(k => !!state.publications[k].receipts[hit.actor])) return reply('')
                active.participants[hit.actor] = {at:now}
            }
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
            return reply('P02 · ' + active.id + ' · ' + count + (active.wallet ? ' acreditaciones al monedero.' : ' acreditaciones simuladas.'), true)
        })
    }

    function status(storage, now, id, uuid) {
        return transition(storage, now, function (state) {
            let pub = state.publications[id]
            if (!pub || pub.id !== id) return reply('Publicación desconocida.')
            let receipt = pub.receipts[uuid]
            return reply(pub.id + ' · ' + pub.status + ' · ' + mc8Progress(pub, uuid) +
                (receipt ? receipt.ccSim + ' CC y ' + receipt.pgSim + (pub.wallet ? ' PG en el monedero' : ' PG simulados') :
                pub.rule.auto ? 'sin premio' : pub.participants[uuid] ? 'participante sin liquidación' : 'sin activar'))
        })
    }

    return {read: read, publish: publish, activate: activate, recordHit: recordHit, death: death,
        status: status, transition: transition, peek: peek, accepts: accepts}
}

let mc8Motor = mc8CreateMotor('CTR-15', 'mistral_viii_dev_v1', 'DEV-C3-')
let mc8Labs = {}
for (let lab of ['CTR-01', 'CTR-12', 'CTR-21', 'CTR-52', 'MAG-I-04']) {
    mc8Labs[lab] = mc8CreateMotor(lab, 'mistral_viii_dev_' + lab, 'DEV-' + lab + '-')
}

function mc8ByPublication(id) {
    for (let lab in mc8Labs) {
        if (id.indexOf('DEV-' + lab + '-') === 0) return mc8Labs[lab]
    }
    return mc8Motor
}
