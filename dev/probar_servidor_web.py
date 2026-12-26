"""Prueba de servidor_web/servidor.py: votos por IP en la página de contratos.

Uso: python dev/probar_servidor_web.py
Arranca el servidor real en un puerto libre con una carpeta web de prueba. Con --prueba, la cabecera X-Prueba-IP
finge la IP de quien vota; sin --prueba se ignora.
"""
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SERVIDOR = os.path.join(RAIZ, 'servidor_web', 'servidor.py')


def puerto_libre():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def escribir_comunidad(carpeta, votables, activos=(), historial=()):
    with open(os.path.join(carpeta, 'comunidad.json'), 'w', encoding='utf-8') as f:
        json.dump({'contratos': {'votables': [{'ctr': c} for c in votables], 'activos': list(activos), 'historial': list(historial)}}, f)
    marca = time.time() + escribir_comunidad.vez
    escribir_comunidad.vez += 2
    os.utime(os.path.join(carpeta, 'comunidad.json'), (marca, marca))


escribir_comunidad.vez = 2


def arrancar(carpeta, votos, *extra):
    puerto = puerto_libre()
    proceso = subprocess.Popen([sys.executable, SERVIDOR, '--puerto', str(puerto), '--carpeta', carpeta, '--votos', votos, *extra],
                               stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    linea = proceso.stdout.readline()
    assert 'Sirviendo' in linea, linea + proceso.stderr.read()
    return proceso, 'http://127.0.0.1:%d' % puerto


def pedir(base, ruta, cuerpo=None, ip=None, crudo=None):
    datos = crudo if crudo is not None else (json.dumps(cuerpo).encode() if cuerpo is not None else None)
    pedido = urllib.request.Request(base + ruta, data=datos, method='POST' if datos is not None else 'GET')
    pedido.add_header('Content-Type', 'application/json')
    if ip:
        pedido.add_header('X-Prueba-IP', ip)
    try:
        with urllib.request.urlopen(pedido, timeout=5) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as error:
        return error.code, error.read()


def votar(base, contrato, nota, ip):
    codigo, cuerpo = pedir(base, '/api/votar', {'contrato': contrato, 'nota': nota}, ip)
    return codigo, json.loads(cuerpo)


with tempfile.TemporaryDirectory() as tmp:
    web = os.path.join(tmp, 'web')
    os.mkdir(web)
    with open(os.path.join(web, 'contratos.html'), 'w', encoding='utf-8') as f:
        f.write('<!DOCTYPE html><title>ok</title>')
    for ruta, contenido in (('mapa.html', b'<!DOCTYPE html><title>mapa</title>'), ('estado.json', b'{}'),
                            ('mapa/tiles/zoom.0/0/0/tile.0.0.webp', b'RIFF0000WEBP'), ('mapa/lib/ol.js', b'var ol={}'),
                            ('mapa/unmined.map.properties.js', b'var UnminedMapProperties={}'),
                            ('mapa/index.html', b'<!DOCTYPE html><title>uNmINeD</title>'),
                            ('mapa/unmined.map.players.js', b'var UnminedPlayers=[{name:"x",x:1,z:2}]'),
                            ('mapa/playerimages/default.png', b'png')):
        destino = os.path.join(web, *ruta.split('/'))
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        with open(destino, 'wb') as f:
            f.write(contenido)
    votos = os.path.join(tmp, 'votos.json')
    escribir_comunidad(web, ['CTR-20', 'CTR-11', 'CTR-05'], activos=[{'ctr': 'CTR-12', 'inicio': 1000}])

    # El archivo de votos no puede quedar dentro de la carpeta servida.
    rechazo = subprocess.run([sys.executable, SERVIDOR, '--carpeta', web, '--votos', os.path.join(web, 'votos.json')], capture_output=True, text=True)
    assert rechazo.returncode != 0 and 'no puede estar dentro' in rechazo.stderr, rechazo.stderr

    proceso, base = arrancar(web, votos, '--prueba')
    try:
        # Sirve las páginas como antes.
        assert pedir(base, '/contratos.html')[0] == 200
        # Caché: mosaicos del mapa y librerías 6 h; páginas revalidadas; JSON y API nunca. Sin listar carpetas.
        def cabeceras(ruta, extra=None):
            pedido = urllib.request.Request(base + ruta, headers=extra or {})
            try:
                with urllib.request.urlopen(pedido, timeout=5) as r:
                    return r.status, r.headers
            except urllib.error.HTTPError as error:
                return error.code, error.headers
        codigo, h = cabeceras('/mapa/tiles/zoom.0/0/0/tile.0.0.webp')
        assert codigo == 200 and h['Cache-Control'] == 'public, max-age=21600' and h['Content-Type'] == 'image/webp', dict(h)
        assert cabeceras('/mapa/lib/ol.js')[1]['Cache-Control'] == 'public, max-age=21600'
        codigo, h = cabeceras('/mapa.html')
        assert h['Cache-Control'] == 'no-cache' and h['Content-Type'].startswith('text/html') and h['X-Content-Type-Options'] == 'nosniff', dict(h)
        assert cabeceras('/mapa/unmined.map.properties.js')[1]['Cache-Control'] == 'no-cache'
        assert cabeceras('/estado.json?t=1')[1]['Cache-Control'] == 'no-store'
        codigo, h = cabeceras('/api/votos')
        assert h.get_all('Cache-Control') == ['no-store'], h.get_all('Cache-Control')
        # Revalidar una página que no cambió responde 304, sin volver a enviarla.
        modificado = cabeceras('/mapa.html')[1]['Last-Modified']
        assert modificado and cabeceras('/mapa.html', {'If-Modified-Since': modificado})[0] == 304
        assert cabeceras('/mapa/tiles/')[0] == 404, 'sin listado de carpetas'
        # La exportación puede traer la última posición guardada de cada jugador: no se sirve.
        assert cabeceras('/mapa/unmined.map.players.js')[0] == 404
        assert cabeceras('/mapa/playerimages/default.png')[0] == 404
        # La página propia de uNmINeD lleva a mapa.html.
        class SinSeguir(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *a, **k):
                return None
        for ruta in ('/mapa/', '/mapa/index.html', '/mapa'):
            try:
                urllib.request.build_opener(SinSeguir).open(base + ruta, timeout=5)
                assert False, ruta
            except urllib.error.HTTPError as error:
                assert error.code == 302 and error.headers['Location'] == '/mapa.html', (ruta, error.code)

        # Un voto por IP y contrato; votar otra vez lo cambia.
        codigo, r = votar(base, 'CTR-20', 6, '190.1.1.1')
        assert codigo == 200 and r['mensaje'] == '¡Voto guardado!', r
        assert r['notas']['CTR-20'] == {'media': 6, 'n': 1, 'dist': [0, 0, 0, 0, 0, 1, 0]}, r
        assert r['mios'] == {'CTR-20': 6}
        codigo, r = votar(base, 'CTR-20', 3, '190.1.1.1')
        assert codigo == 200 and r['mensaje'] == 'Cambiaste tu voto.' and r['notas']['CTR-20']['n'] == 1 and r['notas']['CTR-20']['media'] == 3, r
        codigo, r = votar(base, 'CTR-20', 7, '200.2.2.2')
        assert r['notas']['CTR-20']['n'] == 2 and r['notas']['CTR-20']['media'] == 5 and r['mios'] == {'CTR-20': 7}, r

        # IPv6: un mismo bloque /64 vota una vez; una IPv4 escrita como IPv6 es la misma IPv4.
        votar(base, 'CTR-11', 4, '2001:db8:1:2::1')
        codigo, r = votar(base, 'CTR-11', 5, '2001:db8:1:2:ffff::9')
        assert r['mensaje'] == 'Cambiaste tu voto.' and r['notas']['CTR-11']['n'] == 1, r
        codigo, r = votar(base, 'CTR-20', 1, '::ffff:190.1.1.1')
        assert r['mensaje'] == 'Cambiaste tu voto.' and r['notas']['CTR-20']['n'] == 2, r

        # Notas y contratos inválidos.
        for nota in (0, 8, '6', 6.5, True, None):
            assert votar(base, 'CTR-20', nota, '1.2.3.4')[0] == 400, nota
        assert votar(base, 'ctr-20', 5, '1.2.3.4')[0] == 400
        assert votar(base, 'CTR-12', 5, '1.2.3.4')[0] == 409, 'en curso: no se vota'
        assert votar(base, 'CTR-62', 5, '1.2.3.4')[0] == 409, 'no está por votar'
        assert pedir(base, '/api/votar', crudo=b'no es json', ip='1.2.3.4')[0] == 400
        assert pedir(base, '/api/votar', crudo=b'{"contrato":"CTR-20","nota":5,"x":"' + b'a' * 600 + b'"}', ip='1.2.3.4')[0] == 400
        assert pedir(base, '/api/otra', {'a': 1}, '1.2.3.4')[0] == 404

        # Hasta 20 votos por minuto por IP.
        for i in range(20):
            assert votar(base, 'CTR-05', 1 + i % 7, '9.9.9.9')[0] == 200
        codigo, r = votar(base, 'CTR-05', 2, '9.9.9.9')
        assert codigo == 429 and 'Espera' in r['error'], r

        # GET devuelve las notas de todos y los votos propios.
        codigo, cuerpo = pedir(base, '/api/votos', ip='200.2.2.2')
        r = json.loads(cuerpo)
        assert codigo == 200 and r['mios'] == {'CTR-20': 7} and set(r['notas']) == {'CTR-20', 'CTR-11', 'CTR-05'}, r

        # Al publicarse CTR-20, sus votos anteriores dejan de contar; los nuevos sí.
        ahora = int(time.time() * 1000)
        escribir_comunidad(web, ['CTR-20', 'CTR-11', 'CTR-05'], historial=[{'ctr': 'CTR-20', 'inicio': ahora + 5}])
        time.sleep(0.05)
        r = json.loads(pedir(base, '/api/votos', ip='200.2.2.2')[1])
        assert 'CTR-20' not in r['notas'] and r['mios'] == {}, r
        assert 'CTR-11' in r['notas']
        codigo, r = votar(base, 'CTR-20', 6, '200.2.2.2')
        assert r['notas']['CTR-20']['n'] == 1 and r['mensaje'] == '¡Voto guardado!', r

        # Sin IP guardadas: solo huellas.
        texto = open(votos, encoding='utf-8').read()
        for ip in ('190.1.1.1', '200.2.2.2', '2001:db8', '9.9.9.9'):
            assert ip not in texto, ip
    finally:
        proceso.terminate()
        proceso.wait(5)

    # Los votos sobreviven al reinicio, y sin --prueba la cabecera X-Prueba-IP no cambia la IP.
    proceso, base = arrancar(web, votos)
    try:
        r = json.loads(pedir(base, '/api/votos')[1])
        assert r['notas']['CTR-11']['n'] == 1
        votar(base, 'CTR-05', 3, '50.0.0.1')
        codigo, r = votar(base, 'CTR-05', 4, '60.0.0.2')
        assert r['mensaje'] == 'Cambiaste tu voto.', 'sin --prueba vale la IP real'
    finally:
        proceso.terminate()
        proceso.wait(5)

print('OK · servidor web: un voto por IP y contrato (IPv6 por /64), cambio de voto, validación, límite por minuto, '
      'votos anteriores a cada publicación descartados, sin IP guardadas, reinicio, caché por tipo de archivo, sin listar carpetas y sin las posiciones guardadas de la exportación.')
