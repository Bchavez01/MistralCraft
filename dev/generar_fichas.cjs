// Dibuja las cuatro fichas del casino (16×16) en kubejs/assets/kubejs/textures/item/.
// Uso, desde la raíz: node dev/generar_fichas.cjs
const fs = require('fs'), path = require('path'), zlib = require('zlib')
const colors = {morada: [128, 52, 170], verde: [40, 150, 70], azul: [40, 90, 200], roja: [200, 40, 45]}
const crcTable = Array.from({length: 256}, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => { const head = Buffer.alloc(8); head.writeUInt32BE(data.length); head.write(type, 4)
    const tail = Buffer.alloc(4); tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), data]))); return Buffer.concat([head, data, tail]) }
const shade = (rgb, f) => rgb.map(v => Math.max(0, Math.min(255, Math.round(v * f))))
function draw(rgb) {
    const rows = []
    for (let y = 0; y < 16; y++) {
        const row = [0]
        for (let x = 0; x < 16; x++) {
            const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), angle = Math.atan2(dy, dx)
            let pixel = [0, 0, 0, 0]
            if (d <= 7.6) {
                // Borde con muescas blancas, anillo claro y centro con brillo arriba a la izquierda.
                if (d > 6.2) pixel = [...(Math.floor((angle + Math.PI) / (Math.PI / 4)) % 2 ? [245, 245, 245] : shade(rgb, 0.8)), 255]
                else if (d > 5.2) pixel = [...shade(rgb, 0.65), 255]
                else if (d > 3.6) pixel = [...shade(rgb, 1.15), 255]
                else pixel = [...shade(rgb, dx + dy < -2 ? 1.35 : 1), 255]
                if (d > 6.9) pixel = [...shade(rgb, 0.45), 255]
            }
            row.push(...pixel)
        }
        rows.push(Buffer.from(row))
    }
    const header = Buffer.alloc(13); header.writeUInt32BE(16, 0); header.writeUInt32BE(16, 4); header[8] = 8; header[9] = 6
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
        chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))])
}
const folder = path.join(__dirname, '..', 'kubejs', 'assets', 'kubejs', 'textures', 'item')
fs.mkdirSync(folder, {recursive: true})
for (const [name, rgb] of Object.entries(colors)) {
    fs.writeFileSync(path.join(folder, 'ficha_' + name + '.png'), draw(rgb))
    console.log('ficha_' + name + '.png')
}
