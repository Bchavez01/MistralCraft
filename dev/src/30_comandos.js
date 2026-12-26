ServerEvents.commandRegistry(event => {
    let commands = event.commands
    let args = event.arguments
    let root = commands.literal('mcdev')
    function register(name, parameter, admin, action, type) {
        let kind = type || args.STRING
        let node = commands.literal(name)
        if (admin) node = node.requires(source => source.hasPermission(2))
        node.then(commands.argument(parameter, kind.create(event)).executes(ctx => {
            let player = ctx.source.getPlayerOrException()
            let value = String(kind.getResult(ctx, parameter))
            let message = action(player.getServer().getPersistentData(), Date.now(), value, String(player.getUuid()), player)
            player.tell('[Mistral DEV] ' + message)
            return 1
        }))
        root.then(node)
    }
    register('publicar', 'plantilla', true, (store, now, id, actor, player) => {
        if (id === 'CTR-01') return 'Usa /mcdev bioma <bioma|aqui> [minutos]'
        if (!Object.prototype.hasOwnProperty.call(mc8Cards,id)) return 'Plantilla no habilitada en DEV.'
        if (mc8Reasons[id.substring(4)]) return 'Plantilla no habilitada en DEV. ' + mc8CardCheck(id)
        let motor = mc8Labs[id] || mc8Motor
        let result = motor.publish(store, now, id, actor)
        mc8Announce(player.getServer(), result)
        return result
    })
    register('frontera','destino',true,(store,now,value,uuid,player) => {
        if (value !== 'aqui') return 'Uso: /mcdev frontera aqui en el destino elegido.'
        let pos = player.blockPosition()
        let point = {x:Number(pos.getX()), y:Number(pos.getY()), z:Number(pos.getZ()), dimension:String(player.getLevel().getDimension())}
        let result = mc8Labs['CTR-07'].publish(store,now,'CTR-07',uuid,{point:point})
        mc8Announce(player.getServer(), result, 'Llega a ' + point.dimension + ' ' + point.x + ' ' + point.y + ' ' + point.z +
            ' (margen de 16 bloques por eje).')
        return result
    })
    register('consejo','bioma',true,(store,now,value,uuid,player) => {
        if (value !== 'aqui') return 'Uso: /mcdev consejo aqui en el bioma elegido.'
        let biome = mc8Biome(player)
        let result = mc8Labs['CTR-50'].publish(store,now,'CTR-50',uuid,{biome:biome})
        mc8Announce(player.getServer(), result, mc8Cards['CTR-50'].goal + ' Bioma del consejo: ' + biome + '.')
        return result
    })
    register('contratos', 'ficha', true, mc8ContractCheck)
    register('ensayo', 'objetivo', true, (store, now, id, actor) => mc8Labs['MAG-I-04'].publish(store, now, id, actor))
    register('bioma', 'bioma', true, mc8PublishRace, args.GREEDY_STRING)
    register('cancelar', 'publicacion', true, mc8CancelContract)
    register('libro', 'rama', false, mc8OpenBook, args.GREEDY_STRING)
    register('verificar', 'rama', true, mc8StartTour, args.GREEDY_STRING)
    register('reiniciar', 'rama', true, mc8ResetBook)
    register('activar', 'publicacion', false, (store, now, id, actor) => mc8ByPublication(id).activate(store, now, id, actor))
    register('estado', 'publicacion', false, (store, now, id, actor) => mc8ByPublication(id).status(store, now, id, actor))
    register('titulo', 'rama', false, mc8ChooseTitle)
    register('fichas', 'cc', false, mc8BuyChips, args.GREEDY_STRING)
    register('dar', 'ajuste', true, mc8GiveMoney, args.GREEDY_STRING)
    register('mapa', 'eleccion', false, mc8MapChoose)
    register('render', 'accion', true, mc8MapRender)
    register('mapaweb', 'accion', true, mc8WebMapSwitch)
    register('mercado', 'oferta', false, mc8Market, args.GREEDY_STRING)
    root.then(commands.literal('cobrar').executes(ctx => {
        let player = ctx.source.getPlayerOrException()
        player.tell('[Mistral DEV] ' + mc8CashChips(player.getServer().getPersistentData(), Date.now(), String(player.getUuid()), player))
        return 1
    }))
    root.then(commands.literal('guia').executes(ctx => {
        let player = ctx.source.getPlayerOrException()
        mc8GiveGuide(player.getServer(), player)
        player.tell('[Mistral DEV] Te dimos otra copia de la guía.')
        return 1
    }))
    root.then(commands.literal('web').requires(source => source.hasPermission(2)).executes(ctx => {
        let player = ctx.source.getPlayerOrException()
        player.tell('[Mistral DEV] Página de rendimiento\n' + mc8WebCheck(player.getServer()) + '\n' + mc8CommunityCheck(player.getServer()))
        return 1
    }))
    root.then(commands.literal('saldo').executes(ctx => {
        let player = ctx.source.getPlayerOrException()
        player.tell(mc8Balance(player.getServer().getPersistentData(), String(player.getUuid())))
        return 1
    }))
    function registerWork(operation) {
        let node = commands.literal(operation)
        if (['postular','adherir'].indexOf(operation) < 0) node = node.requires(source => source.hasPermission(2))
        let publication = commands.argument('publicacion', args.STRING.create(event))
        publication.then(commands.argument('acta', args.GREEDY_STRING.create(event)).executes(ctx => {
            let actor = ctx.source.getPlayerOrException()
            let data
            try {
                data = JSON.parse(String(args.GREEDY_STRING.getResult(ctx, 'acta')))
            } catch (error) {
                actor.tell('Acta inválida. Usa un objeto JSON con comillas dobles.')
                return 0
            }
            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                actor.tell('El acta debe ser un objeto JSON.')
                return 0
            }
            let result = mc8WorkAction(actor.getServer().getPersistentData(), Date.now(),
                String(actor.getUuid()), operation, String(args.STRING.getResult(ctx, 'publicacion')), data)
            actor.tell('[Mistral DEV] ' + result)
            return 1
        }))
        root.then(node.then(publication))
    }
    let operations = ['postular','adherir','adjudicar','inspeccionar','abandono']
    operations.forEach(registerWork)
    event.register(root)
})
