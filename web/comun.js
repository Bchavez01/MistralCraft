// Utilidades de las páginas de comunidad. Todo lo que escriben los jugadores (nombres, ofertas) se pinta como texto,
// nunca como HTML.
'use strict'

// <libros>
const LIBROS_CORTOS = [{"codigo":"EXP","nombre":"Exploración y Aventura","grupo":"aventura"},{"codigo":"LCH","nombre":"Lucha, Cacería y Jefes","grupo":"aventura"},{"codigo":"CON","nombre":"Construcción y Decoración","grupo":"oficios"},{"codigo":"ING","nombre":"Ingeniería y Create","grupo":"tecnica"},{"codigo":"MAG","nombre":"Magia y Alquimia","grupo":"magia","una":true,"rutas":["Ars Nouveau","Iron's Spells"]},{"codigo":"BRU","nombre":"Señor de la Brujería","grupo":"magia"},{"codigo":"REL","nombre":"Cazador de Reliquias","grupo":"aventura"},{"codigo":"SEG","nombre":"Maestro de la Seguridad","grupo":"tecnica"},{"codigo":"NOC","nombre":"Señor de la Noche","grupo":"magia","una":true,"rutas":["Vampiro","Cazador"]},{"codigo":"DIM","nombre":"Cazador de Jefes Dimensionales","grupo":"aventura"},{"codigo":"VID","nombre":"Vida, Sociedad y Familia","grupo":"tecnica","una":false,"rutas":["familia","comunidad"]},{"codigo":"CAZ","nombre":"Cazador de Bestias","grupo":"aventura"},{"codigo":"MIN","nombre":"Maestro Minero","grupo":"oficios"},{"codigo":"AGR","nombre":"Agricultura y Ganadería","grupo":"oficios"},{"codigo":"GAS","nombre":"Maestro de la Gastronomía","grupo":"oficios"},{"codigo":"HER","nombre":"Maestro Herrero","grupo":"oficios"}]
// </libros>
const POR_LIBRO = Object.fromEntries(LIBROS_CORTOS.map(l => [l.codigo, l]))

function el(tag, attrs, ...kids) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue
    if (k === 'class') node.className = v
    else if (k === 'text') node.textContent = v
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v)
    else node.setAttribute(k, v === true ? '' : v)
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) node.append(kid instanceof Node ? kid : String(kid))
  return node
}

const fmt = n => Number(n || 0).toLocaleString('es-CL')
const dec = (n, d = 1) => Number(n || 0).toLocaleString('es-CL', {maximumFractionDigits: d, minimumFractionDigits: 0})

function hace(at) {
  if (!at) return '—'
  const s = Math.max(0, (Date.now() - at) / 1000)
  if (s < 60) return 'hace un momento'
  if (s < 3600) return 'hace ' + Math.floor(s / 60) + ' min'
  if (s < 86400) return 'hace ' + Math.floor(s / 3600) + ' h'
  const d = Math.floor(s / 86400)
  return 'hace ' + d + (d === 1 ? ' día' : ' días')
}

// Tiempo hasta una fecha: «2 d 4 h», «3 h 05 min», «12:09».
function queda(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60
  const dos = n => String(n).padStart(2, '0')
  if (h >= 48) return Math.floor(h / 24) + ' d ' + (h % 24) + ' h'
  if (h >= 1) return h + ' h ' + dos(m) + ' min'
  return m + ':' + dos(s % 60)
}

function duracion(horas) {
  if (horas >= 48) return dec(horas / 24) + ' días'
  if (horas >= 1) return dec(horas) + ' h'
  return Math.round(horas * 60) + ' min'
}

const moneda = (n, tipo) => el('span', {class: 'moneda ' + tipo}, el('img', {class: 'px', src: 'img/' + tipo + '.png', alt: ''}), fmt(n) + ' ' + tipo.toUpperCase())

function iconoLibro(codigo, ruta) {
  const libro = POR_LIBRO[codigo]
  if (libro && libro.una) return 'img/' + codigo.toLowerCase() + '_' + ((ruta || 'A') === 'B' ? 'b' : 'a') + '.png'
  return 'img/' + codigo.toLowerCase() + '.png'
}

const skinValida = j => typeof j.skin === 'string' && /^[0-9a-f]{16,128}$/.test(j.skin)
const urlSkin = j => 'https://textures.minecraft.net/texture/' + j.skin

// Cara 8×8 desde 8,8 y encima el sombrero desde 40,8.
function cara(j, tam = 32) {
  const inicial = () => {
    const d = el('span', {class: 'cara', 'aria-hidden': 'true'}, (j.nombre || '?').charAt(0).toUpperCase())
    d.style.width = d.style.height = tam + 'px'
    d.style.fontSize = Math.round(tam * .5) + 'px'
    return d
  }
  if (!skinValida(j)) return inicial()
  const px = tam / 8
  const capa = (cx, cy) => 'url("' + urlSkin(j) + '") ' + (-cx * px * 8) + 'px ' + (-cy * px * 8) + 'px / ' + (px * 64) + 'px auto no-repeat'
  const img = el('img', {class: 'cara', alt: ''})
  img.style.width = img.style.height = tam + 'px'
  img.style.background = capa(5, 1) + ', ' + capa(1, 1)
  img.onerror = () => img.replaceWith(inicial())
  img.src = urlSkin(j)
  return img
}

// Cuerpo entero de frente, en un canvas de 16×32 píxeles de skin. Dibujar una imagen de otro dominio está permitido;
// la página nunca lee sus píxeles. Las skins antiguas de 64×32 repiten el brazo y la pierna derechos.
function cuerpo(j, px = 8) {
  const c = el('canvas', {width: 16 * px, height: 32 * px, class: 'cuerpo px', role: 'img', 'aria-label': 'Skin de ' + j.nombre})
  const g = c.getContext('2d')
  g.imageSmoothingEnabled = false
  const generico = () => {
    g.clearRect(0, 0, c.width, c.height)
    const r = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x * px, y * px, w * px, h * px) }
    r(4, 0, 8, 8, '#b5835a'); r(4, 0, 8, 2, '#3b2a1a'); r(5, 4, 2, 1, '#fff'); r(9, 4, 2, 1, '#fff'); r(6, 4, 1, 1, '#3a3aa8'); r(9, 4, 1, 1, '#3a3aa8')
    r(4, 8, 8, 12, '#2fa3a3'); r(0, 8, 4, 12, '#2fa3a3'); r(12, 8, 4, 12, '#2fa3a3'); r(0, 17, 4, 3, '#b5835a'); r(12, 17, 4, 3, '#b5835a')
    r(4, 20, 8, 12, '#3a3f9e'); r(4, 29, 8, 3, '#555')
  }
  if (!skinValida(j)) { generico(); return c }
  const img = new Image()
  img.onload = () => {
    const antigua = img.naturalHeight === 32
    const k = img.naturalWidth / 64
    const parte = (sx, sy, w, h, dx, dy, espejo) => {
      if (espejo) {
        g.save(); g.translate((dx + w) * px, dy * px); g.scale(-1, 1)
        g.drawImage(img, sx * k, sy * k, w * k, h * k, 0, 0, w * px, h * px); g.restore()
      } else g.drawImage(img, sx * k, sy * k, w * k, h * k, dx * px, dy * px, w * px, h * px)
    }
    const a = j.fino ? 3 : 4
    parte(8, 8, 8, 8, 4, 0); parte(20, 20, 8, 12, 4, 8)
    parte(44, 20, a, 12, 4 - a, 8)
    if (antigua) parte(44, 20, a, 12, 12, 8, true); else parte(36, 52, a, 12, 12, 8)
    parte(4, 20, 4, 12, 4, 20)
    if (antigua) parte(4, 20, 4, 12, 8, 20, true); else parte(20, 52, 4, 12, 8, 20)
    parte(40, 8, 8, 8, 4, 0)
    if (!antigua) { parte(20, 36, 8, 12, 4, 8); parte(44, 36, a, 12, 4 - a, 8); parte(52, 52, a, 12, 12, 8); parte(4, 36, 4, 12, 4, 20); parte(4, 52, 4, 12, 8, 20) }
  }
  img.onerror = generico
  img.src = urlSkin(j)
  return c
}

function avisar(texto) {
  let caja = document.getElementById('aviso')
  if (!caja) { caja = el('div', {id: 'aviso', role: 'status'}); document.body.append(caja) }
  caja.textContent = texto
  caja.classList.add('ver')
  clearTimeout(avisar.t)
  avisar.t = setTimeout(() => caja.classList.remove('ver'), 4200)
}

async function copiar(texto, explica) {
  try {
    await navigator.clipboard.writeText(texto)
    avisar('Copiado: ' + texto + (explica ? ' · ' + explica : ''))
  } catch (e) {
    prompt('Copia este comando:', texto)
  }
}

function comando(texto, explica) {
  return el('div', {class: 'comando'}, el('span', {text: texto}),
    el('button', {type: 'button', onclick: () => copiar(texto, explica || 'pégalo en el chat del juego')}, 'Copiar'))
}

const perfil = nombre => 'jugadores.html#' + encodeURIComponent(nombre)

// Lee web/comunidad.json cada minuto. El servidor lo escribe cada minuto, o a los pocos segundos de un voto u oferta.
function comunidad(pintar) {
  const estado = document.getElementById('estado-datos')
  async function leer() {
    try {
      const r = await fetch('comunidad.json?' + Date.now(), {cache: 'no-store'})
      if (!r.ok) throw new Error(r.status)
      const datos = await r.json()
      leer.ok = true
      pintar(datos)
      if (estado) estado.textContent = 'Datos del servidor ' + hace(datos.at) + '.'
    } catch (e) {
      if (estado) estado.textContent = 'Todavía no hay datos del servidor: se escriben cada minuto mientras está encendido.'
      if (!leer.ok) pintar(null)
    }
  }
  leer()
  setInterval(leer, 30000)
}
