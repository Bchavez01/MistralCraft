// Fichas del casino de MistralCraft VIII (F4-D02 §06). Solo se obtienen con /mcdev fichas: no tienen receta.
// Este archivo también lo necesitan los jugadores en su instancia, porque registra objetos nuevos.
StartupEvents.registry('item', event => {
    for (let chip of [['morada', '1.000'], ['verde', '2.000'], ['azul', '5.000'], ['roja', '10.000']]) {
        event.create('ficha_' + chip[0]).displayName('Ficha ' + chip[0] + ' · ' + chip[1] + ' CC').maxStackSize(64)
    }
})
