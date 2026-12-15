function mc8Cast(storage, now, uuid, route, spell, publication, token) {
    return mc8Labs['MAG-I-04'].transition(storage, now, (state, pub) => {
        if (!pub || (publication && pub.id !== publication) || !pub.participants[uuid] ||
            pub.receipts[uuid] || !spell) return mc8Result()
        let p = pub.participants[uuid]
        if (!p.routes) p.routes = {}
        let track = p.routes[route] || {casts: 0, spells: {}, evidence: {}}
        if (token && track.evidence[token]) return mc8Result()
        if (token) {
            // Basta recordar los últimos lanzamientos para descartar impactos repetidos.
            track.evidence[token] = true
            let tokens = Object.keys(track.evidence)
            for (let index = 0; index < tokens.length - 64; index++) delete track.evidence[tokens[index]]
        }
        track.casts++
        if (Object.keys(track.spells).length < pub.rule.distinct) track.spells[spell] = true
        p.routes[route] = track
        if (track.casts >= pub.rule.goal && Object.keys(track.spells).length >= pub.rule.distinct) {
            mc8Receipt(pub, uuid, now, pub.rule.cc, pub.rule.pg, route)
            return mc8Result('Ruta ' + route + ' completada. Recibo simulado disponible.', true)
        }
        return mc8Result('', true)
    })
}

function mc8BindArs() {
    let cast = Java.loadClass('com.hollingsworth.arsnouveau.api.event.SpellCastEvent')
    let resolved = Java.loadClass('com.hollingsworth.arsnouveau.api.event.SpellResolveEvent$Post')
    let ids = Java.loadClass('java.util.UUID')
    let marker = 'mistral_p06_lanzamiento'
    NativeEvents.onEvent('lowest', cast, event => {
        if (event.getWorld().isClientSide() || event.isCanceled()) return
        let ctx = event.context
        let actor = ctx.getUnwrappedCaster()
        if (!mc8ServerPlayer(actor) || ctx.getPreviousContext() || ctx.castingTile) return
        let book = String(ctx.getCasterTool().getId())
        if (!/^ars_nouveau:(novice|apprentice|archmage)_spell_book$/.test(book)) return
        let storage = actor.getServer().getPersistentData()
        let state = mc8Labs['MAG-I-04'].read(storage)
        let pub = state.publications[state.active]
        let uuid = String(actor.getUuid())
        if (!pub || !pub.participants[uuid] || pub.receipts[uuid]) return
        let glyphs = []
        for (let i = 0; i < event.spell.size(); i++) glyphs.push(String(event.spell.get(i).getRegistryName()))
        if (!glyphs.length) return
        ctx.tag.putString(marker, JSON.stringify({pub: pub.id, actor: uuid,
            spell: glyphs.join('/'), token: String(ids.randomUUID())}))
    })
    NativeEvents.onEvent(resolved, event => {
        if (event.world.isClientSide()) return
        let ctx = event.context
        let actor = ctx.getUnwrappedCaster()
        if (!mc8ServerPlayer(actor) || ctx.isCanceled()) return
        let raw = String(ctx.tag.getString(marker))
        if (!raw) return
        let evidence = JSON.parse(raw)
        if (String(actor.getUuid()) !== evidence.actor) return
        let msg = mc8Cast(actor.getServer().getPersistentData(), Date.now(), evidence.actor,
            'ars', evidence.spell, evidence.pub, evidence.token)
        if (msg) actor.tell(msg)
    })
}

function mc8BindIron() {
    let cast = Java.loadClass('io.redspace.ironsspellbooks.api.events.SpellOnCastEvent')
    NativeEvents.onEvent(cast, event => {
        let actor = event.getEntity()
        if (!mc8ServerPlayer(actor)) return
        let source = String(event.getCastSource().name())
        if (!mc8Labs['MAG-I-04'].accepts(actor.getServer().getPersistentData(), Date.now(), String(actor.getUuid()))) return
        if (['SPELLBOOK','SCROLL','SWORD'].indexOf(source) < 0) return
        let msg = mc8Cast(actor.getServer().getPersistentData(), Date.now(), String(actor.getUuid()),
            'iron', String(event.getSpellId()), '', '')
        if (msg) actor.tell(msg)
    })
}

for (let bindMagic of [mc8BindArs, mc8BindIron]) {
    try {
        bindMagic()
    } catch (error) {
        console.error('[Mistral P06] Falló el registro de ' + bindMagic.name + ': ' + error)
    }
}
