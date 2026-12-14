
// ================================================
// MISTRALCRAFT VIII
// P01 - EL BIOMA PERDIDO
// Version 0.4
// Minecraft 1.21.1 / NeoForge / KubeJS 7.2
// ================================================

function p01Read(p01Storage) {
    let p01Raw = String(
        p01Storage.getString('mistral_p01_dev')
    )

    return p01Raw === '' ? null : JSON.parse(p01Raw)
}

function p01Write(p01Storage, p01State) {
    p01Storage.putString(
        'mistral_p01_dev',
        JSON.stringify(p01State)
    )
}

// ================================================
// DETECTAR BIOMA
// ================================================

function p01Biome(p01Player) {
    return String(
        p01Player.getBlock().getBiomeId()
    )
}

// ================================================
// ANUNCIOS GLOBALES
// ================================================

function p01Announce(p01Host, p01Message) {
    p01Host.tell('§6[MistralCraft] §r' + p01Message)
}

// ================================================
// COMPROBAR EXPIRACION
// ================================================

function p01Expire(p01Host, p01Storage, p01State) {

    if (
        p01State &&
        p01State.status === 'active' &&
        Date.now() >= p01State.endsAt
    ) {

        p01State.status = 'expired'

        p01Write(p01Storage, p01State)

        p01Announce(
            p01Host,
            '§cEl contrato El bioma perdido ha expirado.'
        )

        p01Announce(
            p01Host,
            '§eGanadores: ' +
            p01State.winners.length + '/3'
        )
    }

    return p01State
}

// ================================================
// COMANDOS ADMINISTRATIVOS
// ================================================

ServerEvents.basicCommand('mistralp01', p01Event => {

    let p01Caller = p01Event.player

    if (!p01Caller) return

    try {

        let p01Host = p01Caller.getServer()
        let p01Storage = p01Host.getPersistentData()

        let p01Args = String(p01Event.input || '')
            .trim().split(/\s+/)

        let p01Action = p01Args[0]

        let p01State = p01Expire(
            p01Host,
            p01Storage,
            p01Read(p01Storage)
        )

        // CONSULTAR BIOMA ACTUAL

        if (p01Action === 'biome') {

            p01Caller.tell(
                '§6[P01] §fBioma actual: §e' +
                p01Biome(p01Caller)
            )

            return
        }

        // ACTIVAR CONTRATO

        if (p01Action === 'start') {

            if (
                p01State &&
                p01State.status === 'active'
            ) {
                p01Caller.tell(
                    '§c[P01] Ya existe un contrato activo.'
                )
                return
            }

            let p01Target = p01Args[1] || ''

            // Seleccionar el bioma actual

            if (p01Target === 'current') {
                p01Target = p01Biome(p01Caller)
            }

            let p01Minutes = Number(
                p01Args[2] || '60'
            )

            if (
                !/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(p01Target) ||
                !Number.isInteger(p01Minutes) ||
                p01Minutes < 1 ||
                p01Minutes > 60
            ) {
                p01Caller.tell(
                    '§cUso: /mistralp01 start current 5'
                )
                return
            }

            p01Write(p01Storage, {
                id: 'DEV-' + Date.now(),
                status: 'active',
                biome: p01Target,
                endsAt: Date.now() + p01Minutes * 60000,
                winners: []
            })

            p01Announce(
                p01Host,
                '§d§lNUEVO CONTRATO: EL BIOMA PERDIDO'
            )

            p01Announce(
                p01Host,
                '§fBioma objetivo: §e' + p01Target
            )

            p01Announce(
                p01Host,
                '§fTiempo disponible: §e' +
                p01Minutes + ' minutos'
            )

            p01Announce(
                p01Host,
                '§fPlazas disponibles: §a3'
            )

            p01Announce(
                p01Host,
                '§ePremio simulado: 6000 CC y 5 PG'
            )

            return
        }

        // CANCELAR CONTRATO

        if (p01Action === 'stop') {

            if (
                p01State &&
                p01State.status === 'active'
            ) {

                p01State.status = 'cancelled'

                p01Write(p01Storage, p01State)

                p01Announce(
                    p01Host,
                    '§cContrato cancelado por un administrador.'
                )

            } else {

                p01Caller.tell(
                    '§c[P01] No hay contrato activo.'
                )
            }

            return
        }

        // CONSULTAR ESTADO

        if (p01Action === 'status') {

            p01Caller.tell('§6§lEL BIOMA PERDIDO')

            p01Caller.tell(
                '§fTu bioma actual: §e' +
                p01Biome(p01Caller)
            )

            if (!p01State) {

                p01Caller.tell(
                    '§cNo hay contratos registrados.'
                )

                return
            }

            p01Caller.tell(
                '§fEstado: §e' + p01State.status
            )

            p01Caller.tell(
                '§fBioma objetivo: §e' + p01State.biome
            )

            p01Caller.tell(
                '§fGanadores: §e' +
                p01State.winners.length + '/3'
            )

            if (p01State.status === 'active') {

                p01Caller.tell(
                    '§fSegundos restantes: §e' +
                    Math.max(
                        0,
                        Math.ceil(
                            (p01State.endsAt - Date.now()) / 1000
                        )
                    )
                )
            }

            // UUID CORREGIDO PARA KUBEJS

            let p01CallerUUID = String(
                p01Caller.getUuid()
            )

            let p01AlreadyWon = false

            for (
                let p01Index = 0;
                p01Index < p01State.winners.length;
                p01Index++
            ) {

                let p01Winner = p01State.winners[p01Index]

                p01Caller.tell(
                    '§6#' + (p01Index + 1) +
                    ' §f' + p01Winner.name
                )

                if (p01Winner.uuid === p01CallerUUID) {
                    p01AlreadyWon = true
                }
            }

            p01Caller.tell(
                p01AlreadyWon
                    ? '§aYa completaste este contrato.'
                    : '§cTodavia no completas este contrato.'
            )

            return
        }

        p01Caller.tell(
            '§e[P01 v0.4] biome | start | status | stop'
        )

    } catch (p01Error) {

        p01Caller.tell(
            '§c[P01] Error: ' + String(p01Error)
        )

        console.error(
            '[P01] Command error: ' + String(p01Error)
        )
    }
})

// ================================================
// DETECCION AUTOMATICA DESDE EL SERVIDOR
// ================================================

ServerEvents.tick(p01Event => {

    try {

        let p01Host = p01Event.server

        // Ejecutar cada 20 ticks

        if (p01Host.getTickCount() % 20 !== 0) return

        let p01Storage = p01Host.getPersistentData()

        let p01State = p01Expire(
            p01Host,
            p01Storage,
            p01Read(p01Storage)
        )

        if (
            !p01State ||
            p01State.status !== 'active'
        ) return

        let p01Players =
            p01Host.getPlayerList().getPlayers()

        for (
            let p01Index = 0;
            p01Index < p01Players.size();
            p01Index++
        ) {

            if (p01State.winners.length >= 3) break

            let p01Explorer = p01Players.get(p01Index)

            // UUID CORREGIDO PARA KUBEJS

            let p01UUID = String(
                p01Explorer.getUuid()
            )

            let p01Duplicate = false

            // Evitar ganadores duplicados

            for (
                let p01Check = 0;
                p01Check < p01State.winners.length;
                p01Check++
            ) {

                if (
                    p01State.winners[p01Check].uuid === p01UUID
                ) {
                    p01Duplicate = true
                    break
                }
            }

            if (p01Duplicate) continue

            // Comprobar bioma

            if (
                p01Biome(p01Explorer) !== p01State.biome
            ) continue

            // Comprobar tiempo restante

            if (Date.now() >= p01State.endsAt) {
                p01Expire(p01Host, p01Storage, p01State)
                break
            }

            let p01Name = String(
                p01Explorer.getGameProfile().getName()
            )

            // Registrar ganador

            p01State.winners.push({
                uuid: p01UUID,
                name: p01Name,
                at: Date.now(),
                ccTest: 6000,
                pgTest: 5
            })

            // Cerrar contrato al alcanzar tres ganadores

            if (p01State.winners.length >= 3) {
                p01State.status = 'completed'
            }

            // Guardar progreso global

            p01Write(p01Storage, p01State)

            // NOTIFICACION PERSONAL

            p01Explorer.tell(
                '§a§lCONTRATO COMPLETADO'
            )

            p01Explorer.tell(
                '§fPosicion: §e#' +
                p01State.winners.length
            )

            p01Explorer.tell(
                '§e+6000 CC y +5 PG (SIMULADOS)'
            )

            // ANUNCIO GLOBAL

            p01Announce(
                p01Host,
                '§a' + p01Name +
                ' ha encontrado el bioma perdido.'
            )

            p01Announce(
                p01Host,
                '§fPlazas restantes: §e' +
                (3 - p01State.winners.length)
            )

            // CIERRE DEL CONTRATO

            if (p01State.status === 'completed') {

                p01Announce(
                    p01Host,
                    '§6§lCONTRATO FINALIZADO'
                )

                p01Announce(
                    p01Host,
                    '§fLas tres plazas han sido ocupadas.'
                )

                break
            }
        }

    } catch (p01Error) {

        console.error(
            '[P01] Tick error: ' + String(p01Error)
        )
    }
})
