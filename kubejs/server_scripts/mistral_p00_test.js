
PlayerEvents.loggedIn(event => {
    const p00Player = event.player
    const p00PersonalData = p00Player.persistentData

    const p00PersonalCount =
        p00PersonalData.getInt('mistral_test_connections') + 1

    p00PersonalData.putInt(
        'mistral_test_connections',
        p00PersonalCount
    )

    p00Player.tell('§6§lMISTRALCRAFT VIII')
    p00Player.tell('§a[P00 v0.5] KubeJS operativo')
    p00Player.tell('§fConexiones personales: §e' + p00PersonalCount)

    const p00WorldData =
        p00Player.getServer().getPersistentData()

    const p00GlobalCount =
        p00WorldData.getInt('mistral_test_total') + 1

    p00WorldData.putInt(
        'mistral_test_total',
        p00GlobalCount
    )

    p00Player.tell('§fConexiones globales: §e' + p00GlobalCount)
    p00Player.tell('§a[P00] Datos globales operativos')

    console.info('[P00] Personal: ' + p00PersonalCount +
        ' | Global: ' + p00GlobalCount)
})
