#!/usr/bin/env python3
"""Servidor de la página de MistralCraft VIII: sirve la carpeta web y recibe los votos de contratos.

Reemplaza a «python3 -m http.server 8100» (pedido del fundador del 24 de diciembre de 2026: votar en la página, un
voto por IP). Sirve los mismos archivos y agrega dos direcciones:

  GET  /api/votos   notas de cada contrato y los votos de quien pregunta
  POST /api/votar   {"contrato": "CTR-12", "nota": 6}

Reglas:
- Una nota del 1 al 7 por IP y contrato. Votar otra vez cambia la nota. Las IPv6 cuentan por su bloque /64, porque un
  mismo equipo puede cambiar el final de su dirección.
- Solo se vota un contrato que el servidor de Minecraft lista como «por votar» en web/comunidad.json.
- Al publicarse un contrato, los votos anteriores dejan de contar: se comparan con la hora de inicio que trae
  comunidad.json.
- No se guardan IP: solo una huella SHA-256 con una sal aleatoria propia del archivo de votos.
- Hasta 20 votos por minuto por IP. Se ignora X-Forwarded-For: no hay proxy delante y cualquiera puede inventarlo.

El archivo de votos debe quedar fuera de la carpeta servida.

Caché (25 de diciembre de 2026, mapa de uNmINeD): los mosaicos del terreno y las librerías se guardan 6 horas en el
navegador; las páginas y scripts se revalidan cada vez (responde 304 si no cambiaron); estado.json, comunidad.json y
la API nunca se guardan. No se listan carpetas.
La exportación puede traer en unmined.map.players.js la última posición guardada de cada jugador: no se sirve, y la
página propia de uNmINeD (mapa/ o mapa/index.html) lleva a mapa.html, que solo muestra a los conectados que eligieron
aparecer.
"""
import argparse
import hashlib
import ipaddress
import json
import os
import re
import secrets
import threading
import time
from collections import defaultdict, deque
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

CONTRATO = re.compile(r'^CTR-\d{2}$')
POR_MINUTO = 20
MAX_CUERPO = 512

# Cache-Control según la dirección pedida. Lo primero que calza gana.
CACHE = [
    (re.compile(r'^/api/'), 'no-store'),
    (re.compile(r'\.json$'), 'no-store'),
    (re.compile(r'^/mapa/tiles/'), 'public, max-age=21600'),
    (re.compile(r'^/mapa/lib/'), 'public, max-age=21600'),
    (re.compile(r'^/img/'), 'public, max-age=21600'),
    (re.compile(r''), 'no-cache'),
]


def politica_cache(ruta):
    ruta = ruta.split('?')[0].split('#')[0]
    for patron, valor in CACHE:
        if patron.search(ruta):
            return valor
    return 'no-cache'


class Urna:
    """Votos guardados en un JSON: {"sal": "...", "votos": {"CTR-12": {"huella": [nota, ms]}}}."""

    def __init__(self, archivo, carpeta_web):
        self.archivo = archivo
        self.comunidad = os.path.join(carpeta_web, 'comunidad.json')
        self.lock = threading.Lock()
        self.recientes = defaultdict(deque)
        self._comunidad = (None, {})
        if os.path.exists(archivo):
            with open(archivo, encoding='utf-8') as f:
                self.datos = json.load(f)
        else:
            self.datos = {'sal': secrets.token_hex(16), 'votos': {}}
            self._guardar()

    def _guardar(self):
        temporal = self.archivo + '.tmp'
        with open(temporal, 'w', encoding='utf-8') as f:
            json.dump(self.datos, f, separators=(',', ':'))
        os.replace(temporal, self.archivo)

    def huella(self, ip):
        try:
            direccion = ipaddress.ip_address(ip)
            if direccion.version == 6 and direccion.ipv4_mapped:
                clave = str(direccion.ipv4_mapped)
            elif direccion.version == 6:
                clave = str(ipaddress.ip_network(ip + '/64', strict=False))
            else:
                clave = str(direccion)
        except ValueError:
            clave = ip
        return hashlib.sha256((self.datos['sal'] + clave).encode()).hexdigest()[:32]

    def estado_minecraft(self):
        """Contratos por votar y la última publicación de cada uno, leídos de comunidad.json cuando cambia."""
        try:
            marca = os.path.getmtime(self.comunidad)
        except OSError:
            return {'votables': set(), 'inicio': {}}
        if self._comunidad[0] != marca:
            try:
                with open(self.comunidad, encoding='utf-8') as f:
                    datos = json.load(f)
                contratos = datos.get('contratos', {})
                inicio = {}
                for c in contratos.get('activos', []) + contratos.get('historial', []):
                    if isinstance(c.get('inicio'), (int, float)):
                        inicio[c['ctr']] = max(inicio.get(c['ctr'], 0), c['inicio'])
                estado = {'votables': {v['ctr'] for v in contratos.get('votables', [])}, 'inicio': inicio}
                self._comunidad = (marca, estado)
            except (OSError, ValueError, KeyError, TypeError):
                pass
        return self._comunidad[1] or {'votables': set(), 'inicio': {}}

    def _vigentes(self, contrato, inicio):
        desde = inicio.get(contrato, 0)
        return {h: v for h, v in self.datos['votos'].get(contrato, {}).items() if v[1] >= desde}

    def resumen(self, ip):
        estado = self.estado_minecraft()
        mia = self.huella(ip)
        notas, mios = {}, {}
        with self.lock:
            for contrato in self.datos['votos']:
                vigentes = self._vigentes(contrato, estado['inicio'])
                if not vigentes:
                    continue
                dist = [0] * 7
                for nota, _ in vigentes.values():
                    dist[nota - 1] += 1
                n = len(vigentes)
                notas[contrato] = {'media': round(sum(i * c for i, c in enumerate(dist, 1)) / n, 2), 'n': n, 'dist': dist}
                if mia in vigentes:
                    mios[contrato] = vigentes[mia][0]
        return {'notas': notas, 'mios': mios}

    def votar(self, ip, contrato, nota, ahora=None):
        ahora = ahora or int(time.time() * 1000)
        if not isinstance(contrato, str) or not CONTRATO.match(contrato):
            return 400, 'Contrato desconocido.'
        if isinstance(nota, bool) or not isinstance(nota, int) or not 1 <= nota <= 7:
            return 400, 'La nota va del 1 al 7.'
        estado = self.estado_minecraft()
        if contrato not in estado['votables']:
            return 409, 'Ese contrato no recibe votos ahora.'
        huella = self.huella(ip)
        with self.lock:
            cola = self.recientes[huella]
            while cola and ahora - cola[0] > 60000:
                cola.popleft()
            if len(cola) >= POR_MINUTO:
                return 429, 'Demasiados votos seguidos. Espera un minuto.'
            cola.append(ahora)
            # Un voto anterior a la última publicación ya no cuenta: votar de nuevo es un voto nuevo.
            anterior = self._vigentes(contrato, estado['inicio']).get(huella)
            self.datos['votos'].setdefault(contrato, {})[huella] = [nota, ahora]
            self._guardar()
        return 200, 'Cambiaste tu voto.' if anterior else '¡Voto guardado!'


class Manejador(SimpleHTTPRequestHandler):
    urna = None
    prueba = False
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{
        '.webp': 'image/webp', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
        '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8'})

    def end_headers(self):
        # La API pone su propio no-store en responder().
        if not self.path.startswith('/api/'):
            self.send_header('Cache-Control', politica_cache(self.path))
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404, 'No existe.')
        return None

    def ip(self):
        # Solo las pruebas (--prueba) pueden fingir otra IP.
        if self.prueba and self.headers.get('X-Prueba-IP'):
            return self.headers['X-Prueba-IP']
        return self.client_address[0]

    def responder(self, codigo, cuerpo):
        datos = json.dumps(cuerpo, ensure_ascii=False).encode('utf-8')
        self.send_response(codigo)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(datos)))
        self.end_headers()
        self.wfile.write(datos)

    def do_GET(self):
        ruta = self.path.split('?')[0].split('#')[0]
        if ruta == '/api/votos':
            self.responder(200, self.urna.resumen(self.ip()))
        elif ruta in ('/mapa', '/mapa/', '/mapa/index.html'):
            self.send_response(302)
            self.send_header('Location', '/mapa.html')
            self.send_header('Content-Length', '0')
            self.end_headers()
        elif ruta == '/mapa/unmined.map.players.js' or ruta.startswith('/mapa/playerimages/'):
            self.send_error(404, 'No existe.')
        else:
            super().do_GET()

    def do_HEAD(self):
        ruta = self.path.split('?')[0].split('#')[0]
        if ruta == '/mapa/unmined.map.players.js' or ruta.startswith('/mapa/playerimages/'):
            self.send_error(404, 'No existe.')
        else:
            super().do_HEAD()

    def do_POST(self):
        if self.path.split('?')[0] != '/api/votar':
            self.responder(404, {'error': 'No existe.'})
            return
        try:
            largo = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            largo = -1
        if not 0 < largo <= MAX_CUERPO:
            self.responder(400, {'error': 'Pedido inválido.'})
            return
        try:
            pedido = json.loads(self.rfile.read(largo))
            contrato, nota = pedido['contrato'], pedido['nota']
        except (ValueError, KeyError, TypeError):
            self.responder(400, {'error': 'Pedido inválido.'})
            return
        codigo, mensaje = self.urna.votar(self.ip(), contrato, nota)
        cuerpo = self.urna.resumen(self.ip())
        cuerpo['mensaje' if codigo == 200 else 'error'] = mensaje
        self.responder(codigo, cuerpo)

    def log_message(self, formato, *args):
        # Sin IP en el registro del sistema: solo la dirección pedida y el código.
        if self.path.startswith('/api/votar'):
            super().log_message('%s', 'voto ' + str(args[1] if len(args) > 1 else ''))


def main():
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    opciones = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    opciones.add_argument('--puerto', type=int, default=8100)
    opciones.add_argument('--carpeta', default=os.path.join(raiz, 'web'))
    opciones.add_argument('--votos', default=os.path.join(raiz, 'servidor_web', 'votos.json'))
    opciones.add_argument('--prueba', action='store_true', help=argparse.SUPPRESS)
    a = opciones.parse_args()
    carpeta = os.path.abspath(a.carpeta)
    votos = os.path.abspath(a.votos)
    if os.path.commonpath([carpeta, votos]) == carpeta:
        raise SystemExit('El archivo de votos no puede estar dentro de la carpeta servida.')
    Manejador.urna = Urna(votos, carpeta)
    Manejador.prueba = a.prueba
    servidor = ThreadingHTTPServer(('', a.puerto), partial(Manejador, directory=carpeta))
    print('Sirviendo %s en el puerto %d · votos en %s' % (carpeta, a.puerto, votos), flush=True)
    servidor.serve_forever()


if __name__ == '__main__':
    main()
