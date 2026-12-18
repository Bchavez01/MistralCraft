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
