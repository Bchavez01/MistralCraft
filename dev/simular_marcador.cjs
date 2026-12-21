// Clases de Minecraft del marcador personal de contratos (dev/src/29_anuncios.js) para los servidores simulados.
// Cada paquete anota su tipo y sus datos; Component$Serializer devuelve el mismo texto JSON.
const packet = kind => class { constructor(...data) { this.kind = kind; this.data = data } }
exports.classes = {'net.minecraft.world.scores.Scoreboard': class { addObjective(name) { return {objective: name} } },
    'net.minecraft.world.scores.criteria.ObjectiveCriteria': {DUMMY: 'dummy'},
    'net.minecraft.world.scores.criteria.ObjectiveCriteria$RenderType': {INTEGER: 'integer'},
    'net.minecraft.network.chat.numbers.BlankFormat': {INSTANCE: 'blank'}, 'net.minecraft.world.scores.DisplaySlot': {SIDEBAR: 'sidebar'},
    'net.minecraft.network.chat.Component$Serializer': {fromJsonLenient: json => json},
    'java.util.Optional': {of: value => value, empty: () => null},
    'net.minecraft.network.protocol.game.ClientboundSetObjectivePacket': packet('objetivo'),
    'net.minecraft.network.protocol.game.ClientboundSetDisplayObjectivePacket': packet('mostrar'),
    'net.minecraft.network.protocol.game.ClientboundSetScorePacket': packet('linea'),
    'net.minecraft.network.protocol.game.ClientboundResetScorePacket': packet('quitar')}
// Comandos de las barras y del anuncio, que las pruebas de otros sistemas pueden ignorar.
exports.ignored = text => /^(scoreboard|title|tellraw|bossbar|execute as @a) /.test(text)
