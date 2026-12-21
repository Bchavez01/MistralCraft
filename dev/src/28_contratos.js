// Contratos dinámicos de F4-D04 sobre el motor de 00_motor.js, aportados por el colaborador (recibidos el 18 de diciembre de 2026).
// mc8Cards: fichas de docs/F5_Matriz_Contratos.md. dev/compilar.ps1 sustituye la línea siguiente al compilar.
let mc8Cards = {}
// Las cifras económicas, el capítulo y el plazo se leen de la matriz durante la compilación.
let mc8Groups = {}
let mc8Reasons = {
    '02':'Pendiente de diseño.', '04':'Fijar dimensión de apertura y recorrido parcial.',

    '08':'Falta definir el punto intermedio de Trail Ruins.',


    '22':'Falta distinguir lingotes nuevos de bloques reciclados.',
    '23':'Falta distinguir lingotes nuevos de bloques reciclados.',
    '29':'La procedencia anterior al registro y las contraptions no están cubiertas.',
    '30':'Falta atribuir fabricación mecánica a un jugador.',
    '31':'Falta acreditar adquisición posterior sin reutilizar existencias.',
    '34':'Falta impedir préstamos circulares y liquidar parciales.',
    '35':'Falta acreditar adquisición posterior de troncos y brotes.',
    '36':'Falta retirada recuperable de entregas y liquidación al vencer.',
    '38':'Falta documentar necesidad y retirar entregas con recuperación.',

    '40':'Falta atribuir cada salida del Cooking Pot a su cocinero.',
    '41':'Pendiente equivalencia entre rutas mágicas.', '42':'Pendiente de diseño.',
    '43':'Pendiente equivalencia, autoría y parcial de cada ruta.',
    '44':'Falta acreditar cada ritual ejecutado por su autor.',
    '45':'Pendiente equivalencia entre rutas mágicas.',
    '46':'Faltan procedencia y disponibilidad de cada artefacto.',
    '47':'Falta acreditar autor y lote de elaboración de pociones.',
    '48':'Falta validar procedencia y evitar reutilización de reliquias.',
    '49':'Falta atribuir los lotes de pociones del aporte compuesto.',


    '54':'Falta verificar sujeto y momento de seis capturas distintas.',
    '55':'Falta excluir pesca automática antes de clasificar capturas.',
    '56':'Falta retirada recuperable de peces y liquidación al vencer.',
    '58':'Falta conciliar entrega, asistencia e inauguración Aether.',
    '60':'Falta verificar vínculo y uso de las dos cámaras.',
    '62':'Retirado por salida de Weather2.', '63':'Retirado por salida de Weather2.',
    '64':'Falta acreditar viaje tecnológico y regreso sin teletransporte.'
}

function mc8Define(number, signal, goals, extra) {
    let id = 'CTR-' + number
    let card = mc8Cards[id]
    let amounts = /^([\d.]+) CC \/ (\d+) PG$/.exec(card.reward)
    let rule = Object.assign({id: id, chapter: Number(card.chapter.substring(1)), hours: card.hours,
        cc: Number(amounts[1].replace(/\./g,'')), pg: Number(amounts[2]), signal: signal,
        goals: goals, auto: true}, extra || {})
    mc8Catalog[id] = rule
    mc8Labs[id] = mc8CreateMotor(id, 'mistral_viii_dev_' + id, 'DEV-' + id + '-')
    if (!mc8Groups[signal]) mc8Groups[signal] = []
    mc8Groups[signal].push(id)
}
mc8Define('03','place',{'portal en ruinas':1})
mc8Define('06','place',{'ciudad antigua':1})
mc8Define('07','point',{destino:1})
mc8Define('09','dimension',{'minecraft:overworld':1,'aether:the_aether':1,'minecraft:the_nether':1})
function mc8DefineRace(number,signal,goals,partial,cc,pg,winners) {
    mc8Define(number,signal,goals,{kind:'ranking',partial:partial,partialCC:cc,partialPG:pg,winners:winners})

}
mc8DefineRace('05','biome',{'minecraft:desert':1,'minecraft:savanna':1,'minecraft:badlands':1},{},2500,2,3)
mc8DefineRace('13','kill',{'minecraft:ravager':1},{'minecraft:pillager':5},2000,1,3)
mc8DefineRace('16','kill',{'minecraft:creeper':30},{'minecraft:creeper':15},2000,2,1)
mc8DefineRace('20','kill',{'minecraft:skeleton':40},{'minecraft:skeleton':20},2500,2,3)
mc8DefineRace('24','craft',{'create:gearbox':16,'create:clutch':8,'create:gearshift':8},
    {'create:gearbox':8,'create:clutch':4,'create:gearshift':4},2500,2,3)
mc8DefineRace('28','craft',{'create:fluid_pipe':16,'create:mechanical_pump':4,'create:fluid_tank':4},
    {'create:fluid_pipe':8,'create:mechanical_pump':2,'create:fluid_tank':2},3000,2,3)
mc8DefineRace('39','table',{'minecraft:stone_bricks':128,'minecraft:glass_pane':64,'minecraft:stone_brick_stairs':32},
    {'minecraft:stone_bricks':64,'minecraft:glass_pane':32,'minecraft:stone_brick_stairs':16},2500,2,3)
mc8Define('10','discovery',{bioma:1},{kind:'global', goal:15, min:1, cap:3, unitCC:2000, perPG:1, limit:2})
mc8Define('50','council',{bioma:1,combate:25,engranajes:32,faroles:16,magia:1},{kind:'consejo',cap:5,categoryCap:4,limit:2})
mc8Define('11','kill',{'minecraft:skeleton':25})
mc8Define('14','kill',{'minecraft:blaze':15},{dimension:'minecraft:the_nether'})
mc8Define('17','kill',{'minecraft:evoker':1,'minecraft:ravager':1,'minecraft:elder_guardian':1})
mc8Define('18','kill',{'minecraft:zombie':1,'minecraft:skeleton':1,'minecraft:creeper':1,'minecraft:spider':1},
    {kind:'global', goal:300, min:10, cap:60, unitCC:150, perPG:10, limit:2})
mc8Define('19','boss',{}, {target:'cataclysm:netherite_monstrosity',fraction:0.15,radius:64})
mc8BindBoss(mc8Catalog['CTR-19'].target,mc8Labs['CTR-19'])
mc8Define('25','craft',{'create:shaft':16,'create:cogwheel':8,'create:large_cogwheel':8})
mc8Define('26','craft',{'create:shaft':1},{kind:'global', goal:1000, min:50, cap:200, unitCC:40, perPG:50, limit:2})
mc8Define('27','craft',{'create:water_wheel':2,'create:large_water_wheel':1,'create:windmill_bearing':2})
mc8Define('32','craft',{'farmersdelight:egg_sandwich':1,'farmersdelight:chicken_sandwich':1,'farmersdelight:hamburger':1,
    'farmersdelight:fruit_salad':1,'farmersdelight:mixed_salad':1})
mc8Define('33','craft',{'minecraft:lantern':16,'minecraft:flower_pot':16,'minecraft:item_frame':8})
mc8Define('37','craft',{'minecraft:lantern':8,'minecraft:flower_pot':8,'minecraft:item_frame':8,'minecraft:painting':8,
    'minecraft:bookshelf':8,'minecraft:lectern':8,'minecraft:white_banner':8,'minecraft:red_carpet':8,
    'minecraft:oak_fence':8,'minecraft:cobblestone_wall':8})
mc8Define('51','work',{}, {auto:false, kind:'obra', reserve:25000, percentages:[20,35,30,15]})
mc8Define('57','work',{}, {auto:false, kind:'obra', reserve:15000, percentages:[20,35,30,15]})
mc8Define('53','photo',{'minecraft:cherry_grove':1,'minecraft:desert':1,'minecraft:snowy_taiga':1,'minecraft:jungle':1})
mc8Define('59','craft',{'securitycraft:alarm':2})
mc8Define('61','trade',{trade:20},{villagers:4})

// Las llegadas del mismo tick forman un solo grupo. Si faltan plazas, conservar la evidencia para inspección.
function mc8SettleRanking(state,pub,now,tick,expiry) {
    let arrivals = pub.arrivals || []
    if (arrivals.length && (expiry || pub.arrivalTick !== tick)) {
        let free = pub.rule.winners - Object.keys(pub.receipts).length
        if (arrivals.length > free) {
            pub.tied = arrivals.slice()
            pub.status = 'held'
        } else {
            for (let uuid of arrivals) mc8Receipt(pub,uuid,now,pub.rule.cc,pub.rule.pg,pub.rule.id)
            if (arrivals.length === free) pub.status = 'completed'
        }
        pub.arrivals = []
    }
    if (expiry && pub.status === 'active') pub.status = 'expired'
    if (pub.status !== 'active') {
        if (pub.status !== 'held') {
            for (let uuid in pub.participants) {
                if (pub.receipts[uuid]) continue
                let counts = pub.participants[uuid].counts
                let partial = pub.rule.id === 'CTR-05' ? Object.keys(counts).length >= 2 :
                    Object.keys(pub.rule.partial).every(k => counts[k] >= pub.rule.partial[k])
                if (partial) mc8Receipt(pub,uuid,now,pub.rule.partialCC,pub.rule.partialPG,pub.rule.id)
            }
        }
        pub.closedAt = now
        state.active = ''
    }
}

function mc8ContractCredit(storage, now, uuid, signal, item, count, evidence) {
    if (!Number.isSafeInteger(count) || count <= 0 || mc8InTour(uuid)) return
    for (let id of mc8Groups[signal] || []) {
        let motor = mc8Labs[id]
        let current = motor.peek(storage)
        if (!current || now >= current.endsAt || current.receipts[uuid]) continue
        if (!current.rule.goals[item] && !(current.rule.partial || {})[item]) continue
        if (current.rule.kind === 'ranking' && (current.arrivals || []).length && current.arrivalTick !== evidence.tick) {
            motor.transition(storage,now,(state,pub) => {
                if (!pub) return mc8Result('')
                mc8SettleRanking(state,pub,now,evidence.tick,false)
                return mc8Result('',true)
            })
        }
        motor.transition(storage, now, (state, pub) => {
            if (!pub || pub.id !== current.id || pub.receipts[uuid]) return mc8Result('')
            let rule = pub.rule
            if (rule.dimension && rule.dimension !== evidence.dimension) return mc8Result('')

            let p = pub.participants[uuid]
            if (!p) {
                if (!rule.kind && Object.keys(state.publications).some(old => !!state.publications[old].receipts[uuid])) return mc8Result('')
                p = {at:now, counts:{}, seen:{}, units:0}
                pub.participants[uuid] = p
            }
            if (signal === 'kill') {
                if (!evidence.victim) return mc8Result('')
                if (!pub.victims) pub.victims = {}
                if (pub.victims[evidence.victim]) return mc8Result('')
            }
            if (rule.kind === 'consejo') {
                if (item === 'bioma' && evidence.biome !== rule.biome) return mc8Result('')
                if (!pub.categories) pub.categories = {}
                if (p.units >= rule.cap || pub.categories[item] >= rule.categoryCap || (item === 'bioma' && p.seen.bioma)) return mc8Result('')
                if (item === 'combate') {
                    if (!evidence.victim) return mc8Result('')
                    if (!pub.victims) pub.victims = {}
                    if (pub.victims[evidence.victim]) return mc8Result('')
                    pub.victims[evidence.victim] = true
                }
                let accumulated = (p.counts[item] || 0) + count
                let lots = Math.min(Math.floor(accumulated / rule.goals[item]), rule.cap-p.units, rule.categoryCap-(pub.categories[item] || 0))
                p.counts[item] = accumulated % rule.goals[item]
                p.units += lots
                pub.categories[item] = (pub.categories[item] || 0) + lots
                if (item === 'bioma') p.seen.bioma = true
                if (Object.keys(rule.goals).every(k => pub.categories[k] === rule.categoryCap)) {
                    for (let actor in pub.participants) {
                        let units = pub.participants[actor].units
                        if (units) mc8Receipt(pub,actor,now,3000*units,2*units,id)
                    }
                    state.active = ''
                    pub.status = 'completed'
                    pub.closedAt = now
                }
            } else if (rule.kind === 'global') {
                if (signal === 'discovery' && (!evidence.biome || p.seen[evidence.biome])) return mc8Result('')
                let units = Math.min(count, rule.cap - p.units, rule.goal - (pub.total || 0))
                if (!units) return mc8Result('')
                if (signal === 'discovery') p.seen[evidence.biome] = true
                p.units += units
                pub.total = (pub.total || 0) + units
                if (pub.total === rule.goal) {
                    for (let contributor in pub.participants) {
                        let total = pub.participants[contributor].units
                        if (total >= rule.min) mc8Receipt(pub, contributor, now, total * rule.unitCC, Math.floor(total / rule.perPG), id)
                    }
                    pub.status = 'completed'
                    pub.closedAt = now
                    state.active = ''
                }
            } else {
                if (signal === 'photo') {
                    if (!evidence.frame || p.seen[evidence.frame]) return mc8Result('')
                    p.seen[evidence.frame] = true
                }
                if (rule.villagers) {
                    if (!evidence.villager) return mc8Result('')
                    p.seen[evidence.villager] = true
                }
                let ceiling = rule.goals[item] || rule.partial[item]
                if (!rule.villagers && p.counts[item] >= ceiling) return mc8Result('')
                p.counts[item] = Math.min(ceiling, (p.counts[item] || 0) + count)
                if (Object.keys(rule.goals).every(k => p.counts[k] >= rule.goals[k]) &&
                    (!rule.villagers || Object.keys(p.seen).length >= rule.villagers)) {
                    if (rule.kind === 'ranking') {
                        pub.arrivalTick = evidence.tick
                        if (!pub.arrivals) pub.arrivals = []
                        if (pub.arrivals.indexOf(uuid) < 0) pub.arrivals.push(uuid)
                    } else mc8Receipt(pub, uuid, now, rule.cc, rule.pg, id)
                }
            }
            if (signal === 'kill') pub.victims[evidence.victim] = true
            return mc8Result('', true)
        })
    }
}

try {
    let frameType = Java.loadClass('io.github.mortuusars.exposure.world.camera.frame.Frame')
    NativeEvents.onEvent(Java.loadClass('io.github.mortuusars.exposure.neoforge.api.event.FrameAddedEvent'),event => {
        let holder = event.getCameraHolder()
        let executor = holder.getServerPlayerExecutingExposure()
        if (!executor.isPresent()) return
        let player = executor.get()
        if (!mc8ServerPlayer(player)) return
        let storage = player.getServer().getPersistentData()
        if (!mc8Labs['CTR-53'].peek(storage)) return
        let frame = event.getFrame(), identifier = frame.identifier()
        if (!frame.isTakenBy(player) || frame.isProjected() || !identifier.isId()) return
        let stored = frame.getExtraDataForReading()['get(io.github.mortuusars.exposure.util.ExtraData$Type)'](frameType.BIOME)
        let biome = mc8Biome(event.getCameraHolderEntity())
        if (stored.isPresent() && String(stored.get()) === biome) {
            mc8ContractCredit(storage,Date.now(),String(player.getUuid()),'photo',biome,1,{frame:String(identifier.id())})
        }
    })
} catch (error) {
    mc8Reasons['53'] = 'Falló el registro del evento de captura de Exposure.'
    mc8Report('CTR-53',error)
}

ItemEvents.crafted(event => {
    let actor = event.getEntity()
    if (!mc8ServerPlayer(actor)) return
    let stack = event.getItem()
    let storage = actor.getServer().getPersistentData(), now = Date.now(), uuid = String(actor.getUuid())
    let item = String(stack.getId()), count = Number(stack.getCount()), ev = {tick:actor.getServer().getTickCount()}
    mc8ContractCredit(storage,now,uuid,'craft',item,count,ev)
    if (mc8Labs['CTR-39'].peek(storage) && actor.containerMenu instanceof Java.loadClass('net.minecraft.world.inventory.CraftingMenu')) {
        mc8ContractCredit(storage,now,uuid,'table',item,count,ev)
    }
    let category = {'create:cogwheel':'engranajes','minecraft:lantern':'faroles','ars_nouveau:source_jar':'magia','irons_spellbooks:arcane_cloth':'magia'}[item]
    if (category) mc8ContractCredit(storage,now,uuid,'council',category,count,ev)
})

// Una muestra inicial dentro no prueba una entrada posterior a la publicación.
function mc8ContractVisits(server) {
    let storage = server.getPersistentData()
    let now = Date.now()
    let tick = server.getTickCount()
    for (let id in mc8Labs) {
        if (mc8Catalog[id].kind !== 'ranking') continue
        let motor = mc8Labs[id]
        let current = motor.peek(storage)
        if (current && (now >= current.endsAt || (current.arrivals || []).length && current.arrivalTick !== tick)) {
            motor.transition(storage,now,(state,pub) => {
                if (!pub) return mc8Result('')
                mc8SettleRanking(state,pub,now,tick,false)
                return mc8Result('',true)
            })
        }
    }
    for (let id of mc8Groups.place.concat(mc8Groups.dimension,mc8Groups.point,mc8Groups.biome,mc8Groups.discovery,mc8Groups.council)) {
        let motor = mc8Labs[id]
        let pub = motor.peek(storage)
        if (!pub || now >= pub.endsAt) continue
        let players = server.getPlayerList().getPlayers()
        for (let i = 0; i < players.size(); i++) {
            let player = players.get(i)
            if (player.isSpectator() || !mc8ServerPlayer(player)) continue
            let uuid = String(player.getUuid())
            if (pub.receipts[uuid]) continue
            let key = Object.keys(pub.rule.goals)[0]
            let place = pub.rule.signal === 'place'
            let location
            if (place) {
                if (id === 'CTR-03') {
                    let level = player.getLevel()
                    let manager = level.structureManager()
                    location = manager.hasAnyStructureAt(player.blockPosition()) ? mc8FindPlace(player,level,manager,
                        mc8Places[key].concat(['minecraft:ruined_portal_nether'])) : ''
                } else location = mc8PlacesAt(player,[key])[key]
            } else if (pub.rule.signal === 'point') {
                let point = pub.rule.point
                let pos = player.blockPosition()
                location = String(player.getLevel().getDimension()) === point.dimension &&
                    Math.abs(pos.getX()-point.x) <= 16 && Math.abs(pos.getY()-point.y) <= 16 &&
                    Math.abs(pos.getZ()-point.z) <= 16 ? 'destino' : ''
            } else if (['biome','discovery','council'].indexOf(pub.rule.signal) >= 0) location = mc8Biome(player)
            else location = String(player.getLevel().getDimension())
            if (location === undefined) continue
            let current = motor.peek(storage)
            if (!current) break
            let last = (current.locations || {})[uuid]
            if (last === location) continue
            // Persistir posición y crédito en orden recuperable: el crédito de entrada es idempotente.
            if (last !== undefined && location) {
                if (pub.rule.signal === 'discovery' || pub.rule.signal === 'council') {
                    if (!pub.rule.biome || location === pub.rule.biome) mc8ContractCredit(storage,now,uuid,pub.rule.signal,'bioma',1,{biome:location})
                } else mc8ContractCredit(storage,now,uuid,pub.rule.signal,place ? key : location,1,{tick:tick})
            }
            motor.transition(storage, now, (state, active) => {
                if (!active) return mc8Result('')
                if (!active.locations) active.locations = {}
                active.locations[uuid] = location
                return mc8Result('',true)
            })
        }
    }
}

function mc8CardCheck(id) {
    let card = mc8Cards[id]
    if (!card || !card.goal || !card.conditions || !card.reward || !(card.hours > 0)) return 'ERROR de ficha'
    let reason = mc8Reasons[id.substring(4)]
    if (reason) return (['CTR-02','CTR-42','CTR-62','CTR-63'].indexOf(id) >= 0 ? 'Inactivo' : 'Pendiente') + ' · ' + reason
    let rule = mc8Catalog[id]
    if (!rule || !(mc8Labs[id] || id === 'CTR-15') || rule.hours !== card.hours) return 'ERROR de controlador/plazo'
    if (rule.cc !== undefined) {
        // En el Rhino de KubeJS, match con /g devuelve solo la primera coincidencia: se usa la misma lectura que mc8Define.
        let numbers = /^([\d.]+) CC \/ (\d+) PG$/.exec(card.reward)
        if (!numbers || Number(numbers[1].replace(/\./g,'')) !== rule.cc || Number(numbers[2]) !== rule.pg) return 'ERROR de premio'
    }
    return 'Disponible en DEV'
}

function mc8ContractCheck(storage, now, requested) {
    let id = requested.toUpperCase()
    if (id === 'PROBAR') return mc8ContractDryRun()
    if (id === 'TODOS') {
        let groups = {}
        for (let n = 1; n <= 64; n++) {
            let code = 'CTR-' + (n < 10 ? '0' : '') + n
            let status = mc8CardCheck(code).split(' · ')[0]
            if (!groups[status]) groups[status] = []
            groups[status].push(code.substring(4))
        }
        return Object.keys(groups).map(status => status + ' (' + groups[status].length + '): ' + groups[status].join(', ')).join('\n')
    }
    if (!Object.prototype.hasOwnProperty.call(mc8Cards,id)) return 'Usa todos, probar o CTR-01 a CTR-64.'
    let card = mc8Cards[id]
    return id + ' · ' + card.name + ' · ' + mc8CardCheck(id) + '\n' + card.goal + '\n' + card.reward + ' · ' +
        card.chapter + ' · ' + card.hours + ' h\n' + card.conditions
}

// Ensayo de reglas con NBT efímero. Nunca pasar el almacenamiento del mundo a esta función.
function mc8TryCard(id) {
    let data = {}
    let storage = {getString:k => data[k] || '', contains:k => Object.prototype.hasOwnProperty.call(data,k),
        putString:(k,v) => { data[k] = v }}
    let rule = mc8Catalog[id]
    let motor = mc8Labs[id] || mc8Motor
    let variant = id === 'CTR-07' ? {point:{x:0,y:64,z:0,dimension:'minecraft:overworld'}} :
        id === 'CTR-01' || id === 'CTR-50' ? {biome:'minecraft:plains',minutes:60} : null
    let message = motor.publish(storage,0,id,'admin',variant)
    if (message.indexOf('Publicada') !== 0) throw Error(message)
    let publication = motor.read(storage).active
    let target = 'a'
    let cc = rule.cc, pg = rule.pg
    if (!rule.auto) motor.activate(storage,1,publication,target)
    if (id === 'CTR-01') {
        mc8RaceSample(storage,1,[{uuid:target,name:target,inside:false}])
        mc8RaceSample(storage,2,[{uuid:target,name:target,inside:true}])
    } else if (rule.kind === 'obra') {
        mc8WorkAction(storage,2,target,'postular',publication,{nota:'ensayo'})
        mc8WorkAction(storage,3,'inspector','adjudicar',publication,{solicitud:target,nota:'ensayo',puntos:[30,25,20,15,10]})
        for (let n=1;n<=4;n++) mc8WorkAction(storage,3+n,'inspector','inspeccionar',publication,
            {hito:n,obligatorios:true,nota:'ensayo',puntos:[40,20,15,15,10]})
    } else if (id === 'CTR-15' || rule.signal === 'boss') {
        motor.recordHit(storage,2,{publication:publication,victim:'boss',actor:target,target:rule.target,amount:15})
        motor.death(storage,3,'boss',rule.target,100,{a:true},target)
    } else if (id === 'CTR-21') mc8CountCraft(storage,2,target,64)
    else if (rule.kind === 'consejo') {
        for (let i=0;i<4;i++) {
            let actor = i === 0 ? target : 'p'+i
            for (let key in rule.goals) for (let n=0;n<rule.goals[key];n++) {
                mc8ContractCredit(storage,2,actor,'council',key,1,{victim:actor+n,biome:'minecraft:plains'})
            }
        }
    } else if (rule.kind === 'global') {
        let legacy = id === 'CTR-12'
        let item = legacy ? rule.target : Object.keys(rule.goals)[0]
        for (let n=0;n<rule.goal;n++) {
            let actor = n < rule.cap ? target : 'p'+Math.floor(n/rule.cap)
            if (legacy) {
                if (n % rule.cap === 0) motor.activate(storage,1,publication,actor)
                mc8CountKill(storage,2,actor,'v'+n)
            } else mc8ContractCredit(storage,2,actor,rule.signal,item,1,{victim:'v'+n,biome:'bioma'+(n%3)})
        }
        cc = rule.cap * (legacy ? rule.ccPerKill : rule.unitCC)
        pg = Math.floor(rule.cap / (legacy ? rule.killsPerPg : rule.perPG))
    } else {
        for (let item in rule.goals) {
            for (let n=0;n<rule.goals[item];n++) mc8ContractCredit(storage,2,target,rule.signal,item,1,
                {dimension:rule.dimension, victim:item+n, villager:'v'+n%4, frame:item+n, tick:2})
        }
        if (rule.kind === 'ranking') motor.transition(storage,3,(state,pub) => {
            mc8SettleRanking(state,pub,3,3,false)
            return mc8Result('',true)
        })
    }
    let receipt = motor.read(storage).publications[publication].receipts[target]
    if (!receipt || receipt.type !== 'simulated' || receipt.ccSim !== cc || receipt.pgSim !== pg) throw Error('recibo inesperado')
}

function mc8ContractDryRun() {
    let passed = [], blocked = [], failed = []
    for (let id in mc8Cards) {
        let status = mc8CardCheck(id)
        if (status === 'Disponible en DEV') {
            try { mc8TryCard(id); passed.push(id.substring(4)) }
            catch (error) { failed.push(id + ' ' + error) }
        } else if (status.indexOf('ERROR') === 0) failed.push(id + ' ' + status)
        else blocked.push(id.substring(4))
    }
    return 'Simulación en memoria · aprobados (' + passed.length + '): ' + passed.join(', ') +
        '\nSin ensayo (' + blocked.length + '): ' + blocked.join(', ') +
        '\nFallos (' + failed.length + '): ' + (failed.join(', ') || 'ninguno')
}

