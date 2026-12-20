// Anuncio de contratos (pedido del fundador el 20 de diciembre de 2026). Al publicar, todos ven un título en pantalla y
// el detalle en el chat. Mientras dure, el marcador lateral (a la derecha, a media altura) muestra cada contrato activo
// con su tiempo restante. Todo es del servidor: los jugadores no instalan nada.

function mc8Left(ms) {
    let seconds = Math.max(0, Math.floor(ms / 1000))
    let hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds / 60) % 60
    let two = n => (n < 10 ? '0' : '') + n
    if (hours >= 48) return Math.floor(hours / 24) + ' d ' + (hours % 24) + ' h'
    if (hours >= 1) return hours + ' h ' + two(minutes) + ' min'
    return minutes + ':' + two(seconds % 60)
}

function mc8ContractTitle(pub) {
    let card = mc8Cards[pub.rule.id]
    return card ? card.name : pub.rule.id
}

// extra reemplaza el objetivo de la ficha cuando la publicación lo concreta (bioma, destino).
function mc8Announce(server, result, extra) {
    let found = /^Publicada (\S+)/.exec(result)
    if (!found) return
    let id = found[1]
    let pub = mc8ByPublication(id).peek(server.getPersistentData())
    if (!pub || pub.id !== id) return
    let card = mc8Cards[pub.rule.id] || {}
    let name = mc8ContractTitle(pub)
    let reward = card.reward || (pub.rule.cc + ' CC / ' + pub.rule.pg + ' PG')
    let join = pub.rule.auto ? {text: 'Participas automáticamente.', color: 'green'} :
        pub.rule.kind === 'obra' ? {text: '[Postular]', color: 'aqua', underlined: true,
            clickEvent: {action: 'suggest_command', value: '/mcdev postular ' + id + ' {"nota":""}'}} :
        {text: '[Activar]', color: 'aqua', underlined: true, clickEvent: {action: 'run_command', value: '/mcdev activar ' + id}}
    let run = text => server.runCommandSilent(text)
    run('title @a times 10 80 20')
    run('title @a subtitle ' + JSON.stringify({text: name, color: 'yellow'}))
    run('title @a title ' + JSON.stringify({text: '¡Nuevo contrato!', color: 'gold', bold: true}))
    run('execute as @a at @s run playsound minecraft:ui.toast.challenge_complete master @s')
    run('tellraw @a ' + JSON.stringify(['', {text: '[Contrato] ', color: 'gold'}, {text: name, color: 'yellow'},
        {text: ' · ' + (extra || card.goal || '') + '\n', color: 'white'},
        {text: 'Premio: ' + reward + (pub.endsAt ? ' · Plazo: ' + mc8Left(pub.endsAt - pub.startsAt) : '') + ' · ', color: 'gray'}, join]))
}

// Líneas del marcador: un contrato activo por línea, el que vence antes arriba. MAG-I-04 es un ensayo del libro.
function mc8BoardLines(storage, now) {
    let motors = [mc8Motor]
    for (let lab in mc8Labs) if (lab !== 'MAG-I-04') motors.push(mc8Labs[lab])
    let rows = []
    for (let motor of motors) {
        let pub = motor.peek(storage)
        if (!pub || pub.status !== 'active' || (pub.endsAt !== null && now >= pub.endsAt)) continue
        let name = mc8ContractTitle(pub)
        if (name.length > 26) name = name.substring(0, 25) + '…'
        rows.push({end: pub.endsAt === null ? Infinity : pub.endsAt, text: JSON.stringify(['', {text: name, color: 'yellow'},
            {text: '  ' + (pub.endsAt === null ? 'sin plazo' : mc8Left(pub.endsAt - now)), color: 'white'}])})
    }
    rows.sort((a, b) => a.end - b.end)
    return rows.slice(0, 10).map(row => row.text)
}

// Solo manda comandos cuando cambia una línea. Tras cargar el script se rehace el marcador por si quedó uno viejo.
let mc8Board = null
function mc8BoardTick(server, now) {
    let lines = mc8BoardLines(server.getPersistentData(), now)
    let old = mc8Board
    if (old && old.length === lines.length && old.every((text, index) => text === lines[index])) return
    mc8Board = lines
    let run = text => server.runCommandSilent(text)
    if (!lines.length) {
        run('scoreboard objectives remove mc8_contratos')
        return
    }
    if (!old || !old.length) {
        run('scoreboard objectives remove mc8_contratos')
        run('scoreboard objectives add mc8_contratos dummy ' + JSON.stringify({text: 'Contratos', color: 'gold', bold: true}))
        run('scoreboard objectives modify mc8_contratos numberformat blank')
        run('scoreboard objectives setdisplay sidebar mc8_contratos')
        old = []
    }
    // Los nombres con punto no pueden ser de jugadores. El puntaje solo ordena: 99 arriba.
    for (let index = 0; index < Math.max(lines.length, old.length); index++) {
        let entry = 'mc8.c' + index
        if (index >= lines.length) run('scoreboard players reset ' + entry + ' mc8_contratos')
        else if (old[index] !== lines[index]) {
            if (index >= old.length) run('scoreboard players set ' + entry + ' mc8_contratos ' + (99 - index))
            run('scoreboard players display name ' + entry + ' mc8_contratos ' + lines[index])
        }
    }
}

ServerEvents.tick(event => {
    let server = event.server
    if (server.getTickCount() % 20 !== 11) return
    try {
        mc8BoardTick(server, Date.now())
    } catch (error) {
        mc8Report('Marcador', error)
    }
})
