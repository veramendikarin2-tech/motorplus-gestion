#!/usr/bin/env python3
"""Comprobación HTTP sobre datos ficticios propios. No usar en una base real."""
import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

base = os.environ.get('API_URL', 'http://127.0.0.1:8080/api').rstrip('/')
password = os.environ.get('DEMO_PASSWORD', 'MotorPlus2026!')
results = []


def request(method, path, body=None, token=None, expected=200, label=None):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    req = Request(base + path, data=json.dumps(body).encode() if body is not None else None,
                  headers=headers, method=method)
    try:
        with urlopen(req, timeout=15) as response:
            status, raw = response.status, response.read()
    except HTTPError as error:
        status, raw = error.code, error.read()
    payload = json.loads(raw) if raw else None
    # Nunca guardar tokens, credenciales ni cabeceras de autenticación.
    if label:
        safe = payload
        if isinstance(safe, dict):
            safe = {k: v for k, v in safe.items() if k not in ('token', 'expiresAt')}
        results.append({'caso': label, 'metodo': method, 'ruta': path, 'esperado': expected,
                        'obtenido': status, 'aprobado': status == expected, 'respuesta': safe})
    if status != expected:
        raise AssertionError(f'{method} {path}: esperado {expected}, obtenido {status}')
    return payload


request('GET', '/clientes', expected=401, label='Sin sesión')
reception = request('POST', '/auth/login', {'usuario': 'recepcion01', 'contrasena': password})['token']
mechanic = request('POST', '/auth/login', {'usuario': 'mecanico01', 'contrasena': password})['token']
other = request('POST', '/auth/login', {'usuario': 'mecanico02', 'contrasena': password})['token']
request('POST', '/auth/login', {'usuario': 'recepcion01', 'contrasena': 'incorrecta'},
        expected=401, label='Credenciales incorrectas')
stamp = str(int(datetime.now(timezone.utc).timestamp() * 1000))
client_body = {'nombres': 'Cliente HTTP ' + stamp, 'documento': stamp,
               'telefono': '900000098', 'correo': 'http@example.com'}
c = request('POST', '/clientes', client_body, reception, 201, 'Crear cliente')
request('POST', '/clientes', client_body, reception, 409, 'Documento duplicado')
vehicle_body = {'clienteId': c['id'], 'placa': 'HPT-' + stamp[-3:], 'marca': 'Toyota',
                'modelo': 'Corolla', 'anio': 2020, 'kilometraje': 1000}
v = request('POST', '/vehiculos', vehicle_body, reception, 201, 'Crear vehículo')
invalid = {**vehicle_body, 'placa': '12345'}
request('POST', '/vehiculos', invalid, reception, 400, 'Placa inválida')
mechanics = request('GET', '/mecanicos', token=reception)
assigned = next(m for m in mechanics if m['nombre'] == 'Javier Pérez')
service = request('GET', '/tipos-servicio', token=reception)[0]
body = {'vehiculoId': v['id'], 'tipoServicioId': service['id'], 'mecanicoId': assigned['id'],
        'kilometraje': 1200, 'fechaEstimadaEntrega': (datetime.now(timezone.utc) + timedelta(days=1)).date().isoformat(),
        'descripcion': 'Servicio de comprobación HTTP con datos ficticios', 'costoEstimado': 180}
request('POST', '/ordenes', body, mechanic, 403, 'Mecánico no crea órdenes')
o = request('POST', '/ordenes', body, reception, 201, 'Crear orden persistente')
request('GET', '/ordenes/' + str(o['id']), token=other, expected=403, label='Orden ajena protegida')
request('PATCH', f'/ordenes/{o["id"]}/estado', {'estado': 'ENTREGADO', 'version': o['version']},
        reception, 409, 'Transición inválida')
version = o['version']
o = request('PATCH', f'/ordenes/{o["id"]}/estado', {'estado': 'EN_REPARACION', 'version': version},
            mechanic, 200, 'Iniciar reparación')
request('PATCH', f'/ordenes/{o["id"]}/estado', {'estado': 'LISTO_PARA_ENTREGA', 'version': version},
        mechanic, 409, 'Versión desactualizada')
o = request('PATCH', f'/ordenes/{o["id"]}/estado', {'estado': 'LISTO_PARA_ENTREGA', 'version': o['version']}, mechanic)
o = request('PATCH', f'/ordenes/{o["id"]}/estado', {'estado': 'ENTREGADO', 'version': o['version']}, reception)
request('GET', f'/vehiculos/{v["id"]}/historial', token=reception, label='Entrega e historial persistido')
request('DELETE', f'/vehiculos/{v["id"]}', token=reception, expected=204, label='Baja lógica de vehículo')
request('DELETE', f'/clientes/{c["id"]}', token=reception, expected=204, label='Baja lógica de cliente')
output = Path(__file__).resolve().parents[1] / 'docs/evidencias/api-http-results.json'
output.write_text(json.dumps({'fecha': datetime.now(timezone.utc).isoformat(), 'entorno': base,
                              'baseDeDatos': 'Ver perfil de ejecución; no inferir MySQL por esta prueba.',
                              'resultados': results}, ensure_ascii=False, indent=2) + '\n')
print(f'{len(results)} comprobaciones HTTP aprobadas. Registro sin tokens: {output}')
