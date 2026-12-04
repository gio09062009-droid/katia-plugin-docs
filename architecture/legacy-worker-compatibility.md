# Compatibilidad del manifiesto canónico con el Worker legado

## Contratos

El contrato de referencia del ecosistema es `apiVersion: "katia.plugin/v1"`, validado por `@katia/plugin-sdk`, `katia-plugin-store` y el Worker nuevo `katia-plugins-worker`.

El importador GitHub del Worker anterior utiliza `manifest_version: "1.0"`. No se debe describir ese formato histórico como el contrato actual del SDK.

## Adaptador propuesto en el PR #2

La rama `feature/plugin-action-engine` del repositorio `katia-extensions` añade compatibilidad con el manifiesto canónico:

- Valida el mismo identificador, semver, permisos y permisos requeridos por acción del SDK.
- Conserva el `apiVersion` canónico en la instantánea guardada.
- Añade metadatos de compatibilidad del importador: proveedor genérico, autenticación `none` e instrucciones declarativas `instructions.md` en la raíz.
- Las acciones canónicas sin transporte se normalizan como GET/read. Los adaptadores oficiales se seleccionan por ID fijo en el servidor; el manifiesto no puede escoger hosts, URLs ni código.
- Exige que la acción solo se ejecute cuando todos sus `requiredPermissions` estén concedidos.

## Límites

- El adaptador no se considera desplegado ni activo en producción hasta que el PR sea revisado, fusionado y desplegado.
- El Worker nuevo y el Worker legado siguen siendo servicios distintos.
- La aprobación del catálogo, el consentimiento del usuario y la autorización por acción son controles separados.
- El adaptador no ejecuta código arbitrario del repositorio.
- La ejecución de paquetes de terceros sigue deshabilitada; el Runtime aislado no es un sandbox.

## Migración de ejemplos

Los ejemplos nuevos deben usar el contrato canónico del SDK. Para el importador GitHub legado, el repositorio de origen debe colocar `katia.plugin.json` y `instructions.md` en la raíz. El formato histórico solo debe conservarse en conectores heredados hasta completar su migración.
