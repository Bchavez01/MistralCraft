// Pone los datos de los 16 libros en web/maestrias.html y web/comun.js, entre las marcas // <libros> y // </libros>.
// Lee los catálogos de dev/src, así que premios, desafíos y requisitos son los mismos del servidor.
// Uso: node dev/generar_web.cjs           escribe la página
//      node dev/generar_web.cjs --revisar  solo avisa si la página quedó desactualizada
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const raiz = path.join(__dirname, '..')
const pagina = path.join(raiz, 'web', 'maestrias.html')
const fuentes = path.join(__dirname, 'src')

const contexto = {console}
vm.createContext(contexto)
vm.runInContext('var mc8Books = {}', contexto)
for (const archivo of fs.readdirSync(fuentes).filter(f => /^25_catalogo/.test(f)).sort()) {
    vm.runInContext(fs.readFileSync(path.join(fuentes, archivo), 'utf8').replace(/^let /gm, 'var '), contexto, {filename: archivo})
}
const libros = vm.runInContext('mc8Books', contexto)

// Lo que se hace en cada libro, en una línea, y su grupo para los filtros de la página.
const textos = {
    EXP: ['aventura', 'Recorre biomas, encuentra estructuras y descubre los secretos del mundo.'],
    LCH: ['aventura', 'Derrota monstruos, defiende aldeas y vence a los grandes jefes.'],
    CON: ['oficios', 'Construye, decora y amuebla con materiales cada vez más nobles.'],
    ING: ['tecnica', 'Arma máquinas con Create: de los engranajes a la gran fábrica.'],
    MAG: ['magia', "Aprende hechizos y alquimia con Ars Nouveau o Iron's Spells."],
    BRU: ['magia', 'Hierbas, calderos, rituales y escobas voladoras.'],
    REL: ['aventura', 'Busca tesoros, artefactos y reliquias, y hazlas crecer.'],
    SEG: ['tecnica', 'Protege tu base con cerraduras, cámaras y defensas.'],
    NOC: ['magia', 'Conviértete en vampiro o caza vampiros.'],
    DIM: ['aventura', 'Vence a los jefes del Aether, el Nether, el End y el abismo.'],
    VID: ['tecnica', 'Gánate a los aldeanos, comercia, forma familia y haz crecer el pueblo.'],
    CAZ: ['aventura', 'Caza animales de todo el mundo, hasta las presas legendarias.'],
    MIN: ['oficios', 'Pica menas: del carbón a los escombros ancestrales.'],
    AGR: ['oficios', 'Siembra, cosecha y cría animales.'],
    GAS: ['oficios', 'Cocina platos, pasteles y banquetes.'],
    HER: ['oficios', 'Forja armas y armaduras, repara, encanta y adorna tu equipo.'],
}

const datos = Object.entries(libros).sort((a, b) => a[1].number - b[1].number).map(([codigo, libro]) => {
    if (!textos[codigo]) throw new Error('Falta la descripción de ' + codigo)
    let cc = libro.mastery.cc, pg = libro.mastery.pg
    const niveles = libro.levels.map(nivel => {
        cc += nivel.bonus.cc
        pg += nivel.bonus.pg
        for (const desafio of nivel.challenges) { cc += desafio.cc; pg += desafio.pg }
        return nivel.challenges.map(desafio => desafio.name)
    })
    // needs: 'EXP-III' o, con rutas, 'A:MAG-II|B:LCH-II'.
    const requisitos = []
    for (const nivel of libro.levels) {
        for (const necesita of nivel.needs || []) {
            for (const opcion of necesita.split('|')) {
                const partes = /^(?:([AB]):)?([A-Z]{3})-(I{1,3}|IV)$/.exec(opcion)
                if (!partes || !libros[partes[2]]) throw new Error('Requisito ilegible en ' + codigo + ': ' + opcion)
                requisitos.push({nivel: nivel.name, libro: partes[2], de: partes[3], ruta: partes[1] ? libro.routes[partes[1]] : ''})
            }
        }
    }
    const fila = {codigo, nombre: libro.name, grupo: textos[codigo][0], texto: textos[codigo][1], cc, pg,
        desafios: niveles.reduce((n, lista) => n + lista.length, 0), niveles, requisitos}
    if (libro.routes) fila.rutas = {A: libro.routes.A, B: libro.routes.B, una: !!libro.singleRoute}
    return fila
})

// maestrias.html recibe todo; comun.js, que usan las páginas de comunidad, solo código, nombre, grupo y rutas.
const cortos = datos.map(l => Object.assign({codigo: l.codigo, nombre: l.nombre, grupo: l.grupo}, l.rutas ? {una: l.rutas.una, rutas: [l.rutas.A, l.rutas.B]} : {}))
const destinos = [
    {archivo: pagina, bloque: '// <libros>\n  const LIBROS = ' + JSON.stringify(datos) + '\n  // </libros>'},
    {archivo: path.join(raiz, 'web', 'comun.js'), bloque: '// <libros>\nconst LIBROS_CORTOS = ' + JSON.stringify(cortos) + '\n// </libros>'},
]
const marcas = /\/\/ <libros>[\s\S]*?\/\/ <\/libros>/
let viejas = []
for (const destino of destinos) {
    const html = fs.readFileSync(destino.archivo, 'utf8')
    const nombre = path.relative(raiz, destino.archivo).replace(/\\/g, '/')
    if (!marcas.test(html)) throw new Error(nombre + ' no tiene las marcas // <libros> y // </libros>')
    const nuevo = html.replace(marcas, () => destino.bloque)
    if (nuevo === html) continue
    if (process.argv.includes('--revisar')) viejas.push(nombre)
    else fs.writeFileSync(destino.archivo, nuevo)
}
if (process.argv.includes('--revisar')) {
    if (viejas.length) { console.error(viejas.join(' y ') + ' desactualizada: ejecuta node dev/generar_web.cjs'); process.exit(1) }
    console.log('web/maestrias.html y web/comun.js al día: ' + datos.length + ' libros')
} else {
    const total = datos.reduce((t, l) => ({cc: t.cc + l.cc, pg: t.pg + l.pg, d: t.d + l.desafios}), {cc: 0, pg: 0, d: 0})
    console.log('web/maestrias.html y web/comun.js: ' + datos.length + ' libros, ' + total.d + ' desafíos, ' + total.cc + ' CC, ' + total.pg + ' PG')
}
