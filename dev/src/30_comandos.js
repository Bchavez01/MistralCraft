ServerEvents.commandRegistry(event => {
    let commands = event.commands
    let args = event.arguments
    let root = commands.literal('mcdev')
    function register(name, parameter, admin, action) {
        let node = commands.literal(name)
        if (admin) node = node.requires(source => source.hasPermission(2))
        node.then(commands.argument(parameter, args.STRING.create(event)).executes(ctx => {
            let player = ctx.source.getPlayerOrException()
            let value = String(args.STRING.getResult(ctx, parameter))
            let message = action(player.getServer().getPersistentData(), Date.now(), value, String(player.getUuid()))
            player.tell('[Mistral DEV] ' + message)
            return 1
        }))
        root.then(node)
    }
    register('publicar', 'plantilla', true, (store, now, id, actor) => {
        let motor = ['CTR-12','CTR-21','CTR-52'].indexOf(id) >= 0 ? mc8Labs[id] : mc8Motor
        return motor.publish(store, now, id, actor)
    })
    register('ensayo', 'objetivo', true, mc8Labs['MAG-I-04'].publish)
    register('activar', 'publicacion', false, (store, now, id, actor) => mc8ByPublication(id).activate(store, now, id, actor))
    register('estado', 'publicacion', false, (store, now, id, actor) => mc8ByPublication(id).status(store, now, id, actor))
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
