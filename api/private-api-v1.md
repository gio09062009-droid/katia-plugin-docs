# Contrato HTTP privado — Katia Plugin API v1

**Estado:** los handlers están conectados al Worker, pero las rutas privadas permanecen deshabilitadas hasta configurar identidad JWKS, D1 y R2. No se han creado esos recursos ni se ha desplegado la configuración.

Base path: `/v1/private`

Todas las rutas privadas requieren `Authorization: Bearer <access-token>`. El principal se obtiene exclusivamente del verificador JWKS configurado. El cliente nunca envía `issuer`, `subject`, `publisherId`, `ownerId` ni roles como prueba de identidad.

## 1. Crear borrador

`POST /v1/private/submissions`

Headers:
- `Content-Type: application/zip`
- `Authorization: Bearer <access-token>`
- `X-Katia-Manifest: <base64url(JSON manifest)>`
- `X-Katia-Publisher-Name: <display name>`

Body: bytes ZIP, límite de 50 MiB. El servidor limita el stream incluso cuando no se envía Content-Length.

Respuesta `201`: `plugin_id`, `version`, `review_status: draft`.

El hash, tamaño y clave R2 son derivados por el servidor. No se aceptan del cliente.

## 2. Enviar borrador a revisión

`POST /v1/private/submissions/{pluginId}/{version}/submit`

JSON:
```json
{
  "packageSha256": "<64 lowercase hex characters>"
}
```

Solo el propietario autenticado puede mover su versión exacta de `draft` a `pending`.

## 3. Decisión de revisión

`POST /v1/private/reviews`

JSON:
```json
{
  "pluginId": "example.plugin",
  "version": "1.2.0",
  "packageSha256": "<64 lowercase hex characters>",
  "decision": "approved"
}
```

Decisiones permitidas: `approved`, `rejected`, `suspended`. La autorización se obtiene de la tabla D1 `reviewers`; no existe un campo de rol en la solicitud. La migración crea esa tabla vacía.

## 4. Instalar versión aprobada

`POST /v1/private/installations`

JSON:
```json
{
  "pluginId": "example.plugin",
  "version": "1.2.0",
  "grantedPermissions": ["profile.read"],
  "consent": true
}
```

El servidor verifica que la versión esté aprobada y que cada permiso concedido exista en el manifiesto. El frontend debe mostrar antes de confirmar el nombre del plugin, publicador, versión, descripción y permisos solicitados. El booleano no reemplaza esa interfaz ni una explicación comprensible.

## 5. Revocar instalación

`DELETE /v1/private/installations/{pluginId}`

Solo el propietario autenticado puede revocar su instalación. La operación deshabilita la instalación y limpia los permisos concedidos.

## Errores y límites

| Código HTTP | Significado |
|---|---|
| 400 | Solicitud inválida |
| 401 | Token ausente o inválido |
| 403 | Origen o revisión no autorizados |
| 404 | Recurso no encontrado |
| 405 | Método/ruta no disponible |
| 409 | Conflicto de estado o instalación |
| 413 | ZIP mayor a 50 MiB o JSON mayor a 8 KiB |
| 415 | Tipo de contenido no admitido |
| 503 | Identidad, D1, R2 o configuración no disponible |

Todas las respuestas JSON usan `Cache-Control: no-store`, incluyen `request_id` y exponen `X-Request-ID`. CORS solo admite orígenes configurados en `ALLOWED_ORIGINS`.

## Rutas que todavía no existen

- No hay endpoint para descargar paquetes.
- No hay endpoint para listar las instalaciones de un usuario.
- No hay interfaz para administrar revisores.
- No hay sandbox ni ejecución de acciones.
- No hay integración con la web de Katia AI.

No crear una interfaz que prometa esas capacidades hasta implementarlas y probarlas. El catálogo público sigue siendo de solo lectura.
