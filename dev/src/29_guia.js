// Guía de bienvenida: un libro escrito que cada jugador recibe al entrar por primera vez al mundo y que puede pedir
// de nuevo con /mcdev guia. Pedido del fundador del 20 de diciembre de 2026. Solo presenta: no cambia reglas ni premios.
// Una página de libro muestra unas 14 líneas de unos 19 caracteres; cada página se mantiene por debajo de eso.
let mc8GuideTitle = 'Guía de MistralCraft'
// Página de rendimiento (29_web.js), servida en el puerto 8100 del servidor.
let mc8GuideWeb = 'http://mistralcraft.serveminecraft.net:8100/'
// Código de cada maestría, el que sale en el TAB y en /mcdev titulo, con un nombre corto que quepa en una línea.
let mc8GuideCodeNames = [['EXP', 'Exploración'], ['LCH', 'Lucha y jefes'], ['CON', 'Construcción'], ['ING', 'Ingeniería'],
    ['MAG', 'Magia'], ['BRU', 'Brujería'], ['REL', 'Reliquias'], ['SEG', 'Seguridad'], ['NOC', 'Noche'], ['DIM', 'Dimensiones'],
    ['VID', 'Vida y familia'], ['CAZ', 'Caza'], ['MIN', 'Minería'], ['AGR', 'Agricultura'], ['GAS', 'Gastronomía'], ['HER', 'Herrería']]
function mc8GuideCodes(from, to) {
    let page = [{text: 'Códigos\n\n', bold: true, color: 'gold'}]
    mc8GuideCodeNames.slice(from, to).forEach(pair => page.push({text: pair[0] + ' ', bold: true}, {text: pair[1] + '\n'}))
    page.push({text: '\nCada uno es un libro de maestría.', color: 'gray'})
    return page
}
let mc8GuidePages = [
    [{text: 'MistralCraft VIII\n\n', bold: true, color: 'dark_purple'},
        {text: 'Guía rápida:\n'},
        {text: '1. Maestrías\n2. Títulos y códigos\n3. Contratos\n4. CC y PG\n5. Casino\n6. Página web\n7. Comandos\n\n'},
        {text: '¿Perdiste la guía? /mcdev guia', color: 'gray', italic: true}],
    [{text: 'Maestrías\n\n', bold: true, color: 'dark_green'},
        {text: 'Son 16 libros de oficios en FTB Quests. Ábrelos con el libro de arriba a la izquierda del inventario.\n\n'},
        {text: 'Marca la casilla «Activar». Solo cuenta lo que hagas después de activarlo.'}],
    [{text: 'Maestrías\n\n', bold: true, color: 'dark_green'},
        {text: 'Cada libro tiene 4 niveles de desafíos. Cada desafío, cada nivel y el libro completo pagan CC y PG.\n\n'},
        {text: 'Algunos niveles piden avanzar otro libro: el premio te espera hasta que lo cumplas.'}],
    [{text: 'Tu título\n\n', bold: true, color: 'gold'},
        {text: '/mcdev titulo <código> muestra en el TAB el icono de esa maestría y tu nivel. Con «ninguno» lo quitas.\n\n'},
        {text: 'Qué significa cada código: en las dos páginas siguientes.', color: 'dark_gray'}],
    mc8GuideCodes(0, 8),
    mc8GuideCodes(8, 16),
    [{text: 'Contratos\n\n', bold: true, color: 'dark_red'},
        {text: 'Son encargos con plazo para todo el servidor. Cuando sale uno, aparece en pantalla y en el chat.\n\n'},
        {text: 'Arriba, una barra marca el tiempo. A la derecha ves tu avance.'}],
    [{text: 'Contratos\n\n', bold: true, color: 'dark_red'},
        {text: 'Muchos cuentan solos. Otros piden pulsar [Activar] en el anuncio.\n\n'},
        {text: 'Al cumplirlo, el premio llega a tu monedero. Unos se logran entre todos; otros premian a los primeros.'}],
    [{text: 'CC y PG\n\n', bold: true, color: 'dark_aqua'},
        {text: 'CC', bold: true}, {text: ': créditos para gastar, por ahora en el casino.\n\n'},
        {text: 'PG', bold: true}, {text: ': puntos de prestigio. No se gastan: miden tu rango y salen en el TAB.\n\n'},
        {text: 'Tu saldo: /mcdev saldo'}],
    [{text: 'Casino\n\n', bold: true, color: 'light_purple'},
        {text: 'Cambia CC por fichas con /mcdev fichas <CC>, en múltiplos de 1.000.\n\n'},
        {text: 'Morada 1.000\nVerde 2.000\nAzul 5.000\nRoja 10.000\n\n'},
        {text: 'Para volver a CC: /mcdev cobrar'}],
    [{text: 'Casino\n\n', bold: true, color: 'light_purple'},
        {text: 'Elige el color al final: /mcdev fichas 10000 morada te da 10 moradas.\n\n'},
        {text: '¿Una roja por moradas? Usa /mcdev cobrar y pide las moradas. Cobrar devuelve todas tus fichas.'}],
    [{text: 'Página web\n\n', bold: true, color: 'dark_green'},
        {text: 'En el navegador ves quién está conectado y cómo anda el servidor: TPS, CPU y memoria.\n\n'},
        {text: '[Abrir la página]', bold: true, color: 'blue', underlined: true, clickEvent: {action: 'open_url', value: mc8GuideWeb}}],
    [{text: 'Comandos\n\n', bold: true, color: 'dark_blue'},
        {text: '/mcdev saldo\n/mcdev titulo <código>\n/mcdev libro <código>\n/mcdev fichas <CC>\n/mcdev cobrar\n/mcdev activar <ID>\n/mcdev estado <ID>\n/mcdev guia\n\n'},
        {text: '¡Buena aventura!', italic: true}]
]

// Texto SNBT entre comillas simples: se escapan la barra invertida y la comilla simple.
function mc8SnbtText(text) {
    return "'" + text.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"
}

// Orden /give del libro. Hasta 1.21.4 cada página es un componente JSON guardado como texto.
function mc8GuideCommand(name) {
    let pages = mc8GuidePages.map(page => mc8SnbtText(JSON.stringify([''].concat(page))))
    return 'give ' + name + ' minecraft:written_book[minecraft:written_book_content={title:' + mc8SnbtText(mc8GuideTitle) +
        ',author:' + mc8SnbtText('MistralCraft') + ',pages:[' + pages.join(',') + ']}]'
}

function mc8GuideKey(uuid) {
    return 'mistral_viii_dev_guia_' + uuid
}

function mc8GiveGuide(server, player) {
    server.runCommandSilent(mc8GuideCommand(String(player.getGameProfile().getName())))
}

// Solo la primera vez en este mundo. La marca vive en los datos del mundo, como el monedero.
function mc8WelcomeGuide(server, player) {
    let storage = server.getPersistentData()
    let key = mc8GuideKey(String(player.getUuid()))
    if (storage.getBoolean(key)) return false
    storage.putBoolean(key, true)
    mc8GiveGuide(server, player)
    player.tell('§d[MistralCraft] §fTe dimos la guía: maestrías, contratos y CC/PG. Si la pierdes, usa §e/mcdev guia§f.')
    return true
}

NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$PlayerLoggedInEvent'), event => {
    let player = event.getEntity()
    try {
        mc8WelcomeGuide(player.getServer(), player)
    } catch (error) {
        mc8Report('Guía', 'No se pudo entregar la guía: ' + error)
    }
})
