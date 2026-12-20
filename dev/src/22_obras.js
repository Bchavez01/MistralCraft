// El inspector firma el acta. Los hitos se guardan con su reparto en una sola transición.
function mc8Rubric(scores, maxima) {
    return Array.isArray(scores) && scores.length === maxima.length &&
        scores.every((n, i) => Number.isInteger(n) && n >= 0 && n <= maxima[i])
}

// Quien integró un equipo o cobró un hito no evalúa esa obra, aunque después la abandone.
function mc8WorkConflict(pub, uuid) {
    let history = pub.work ? pub.work.history : []
    return !!pub.receipts[uuid] || history.some(entry => Array.isArray(entry.team) && entry.team.indexOf(uuid) >= 0)
}

function mc8WorkAction(storage, now, uuid, op, id, data) {
    if (!/^DEV-CTR-(51|52|57)-\d+$/.test(id)) return 'Publicación de obra inactiva.'
    return mc8ByPublication(id).transition(storage, now, (state, pub) => {
        if (!pub || pub.id !== id) return mc8Result('Publicación de obra inactiva.')
        if (op === 'postular' || op === 'adjudicar') {
            let owner = op === 'postular' ? uuid : data.solicitud
            for (let template of ['CTR-51','CTR-52','CTR-57']) {
                let other = mc8Labs[template].peek(storage)
                if (other && other.id !== id && other.endsAt > now &&
                    (other.work ? other.work.owner === owner : !!(other.bids || {})[owner])) {
                    return mc8Result('El responsable ya tiene otra licitación principal.')
                }
            }
        }
        let work = pub.work
        let bids = pub.bids || {}
        let note = typeof data.nota === 'string' ? data.nota.trim() : ''
        if (op === 'postular') {
            if (!pub.participants[uuid] || !note || (work && work.owner)) return mc8Result('Activa la obra, indica propuesta y comprueba que esté en licitación.')
            if (bids[uuid]) return mc8Result('Postulación ya registrada.')
            bids[uuid] = {at: now, proposal: note, team: [uuid]}
            pub.bids = bids
            return mc8Result('Solicitud registrada: ' + uuid, true)
        }
        if (op === 'adherir') {
            let bid = bids[data.solicitud]
            if (!pub.participants[uuid] || !bid || !Array.isArray(bid.team) || (work && work.owner)) return mc8Result('Solicitud no disponible.')
            if (bid.team.indexOf(uuid) >= 0) return mc8Result('Adhesión ya registrada.')
            bid.team.push(uuid)
            return mc8Result('Adhesión registrada.', true)
        }
        if (!note) return mc8Result('Indica el fundamento en nota.')
        if (mc8WorkConflict(pub, uuid)) return mc8Result('Se requiere un evaluador que no haya participado en la obra.')
        if (op === 'adjudicar') {
            let bid = bids[data.solicitud]
            if (!bid || !Array.isArray(bid.team) || bid.team.indexOf(uuid) >= 0 || (work && work.owner) ||
                !mc8Rubric(data.puntos, [30,25,20,15,10])) return mc8Result('Revisar solicitud, independencia y rúbrica de adjudicación.')
            if (!work) work = {stages: [], history: []}
            work.owner = data.solicitud
            work.team = bid.team.slice()
            work.history.push({decision: op, evaluator: uuid, at: now, note: note, scores: data.puntos, owner: work.owner, team: work.team.slice()})
            pub.work = work
            return mc8Result('Adjudicación registrada.', true)
        }
        if (!work || !work.owner || work.team.indexOf(uuid) >= 0) return mc8Result('Se requiere obra adjudicada e inspector independiente.')
        if (op === 'abandono') {
            work.history.push({decision: op, evaluator: uuid, at: now, note: note, owner: work.owner})
            work.owner = ''
            work.team = []
            pub.bids = {}
            return mc8Result('Hitos conservados. Licitación abierta por el trabajo restante.', true)
        }
        let stage = work.stages.length + 1
        if (op !== 'inspeccionar' || data.hito !== stage || data.obligatorios !== true) return mc8Result('Revisar orden de hitos y requisitos obligatorios.')
        let finalStage = stage === pub.rule.percentages.length
        if (finalStage && (!mc8Rubric(data.puntos, [40,20,15,15,10]) ||
            data.puntos.reduce((a,b) => a+b, 0) < 80)) return mc8Result('Recepción pendiente: revisar rúbrica y mínimo de 80.')
        let cc = pub.rule.cc * pub.rule.percentages[stage-1] / 100
        let pg = finalStage ? pub.rule.pg : 0
        let split = data.reparto
        if (!split && work.team.length === 1) {
            split = {}
            split[work.owner] = [cc, pg]
        }
        if (!split || typeof split !== 'object' || Array.isArray(split)) return mc8Result('Indica el reparto acordado por UUID.')
        let totalCC = 0, totalPG = 0
        for (let actor of Object.keys(split)) {
            let share = split[actor]
            if (work.team.indexOf(actor) < 0 || !Array.isArray(share) || share.length !== 2 ||
                !share.every(n => Number.isSafeInteger(n) && n >= 0)) return mc8Result('Beneficiario o importes inválidos.')
            totalCC += share[0]
            totalPG += share[1]
        }
        if (totalCC !== cc || totalPG !== pg) return mc8Result('El reparto debe sumar ' + cc + ' CC y ' + pg + ' PG.')
        work.stages.push({stage: stage, evaluator: uuid, at: now, note: note, split: split, scores: data.puntos || [], mandatory: true})
        for (let actor of Object.keys(split)) {
            mc8Receipt(pub, actor, now, 0, 0, pub.id)
            pub.receipts[actor].ccSim += split[actor][0]
            pub.receipts[actor].pgSim += split[actor][1]
        }
        if (finalStage) {
            pub.status = 'completed'
            pub.closedAt = now
            state.active = ''
        }
        return mc8Result('Hito ' + stage + ' aceptado y liquidado' + (pub.wallet ? ' en el monedero.' : ' en simulación.'), true)
    })
}
