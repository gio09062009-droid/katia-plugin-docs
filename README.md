# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Misión 009 — mapa de integración.** Documento de diseño que conecta los contratos actuales del SDK, Runtime, Store y Worker sin activar integración de producción.

## Documentos

- [Mapa de integración](architecture/integration-contract.md)

## Repositorios relacionados

- `katia-plugin-sdk`: contrato `katia.plugin/v1` y validador de manifiestos.
- `katia-plugin-runtime`: política de permisos y puerta de autorización aislada.
- `katia-plugin-store`: contrato `katia.store/v1` y ciclo de revisión del catálogo.
- `katia-plugins-worker`: Worker de fundación con rutas de diagnóstico.

## Advertencia

El ecosistema sigue en desarrollo. Los contratos documentados no significan que exista autenticación, almacenamiento, descarga o ejecución integrada. No usar con plugins reales ni datos privados hasta completar las pruebas de integración y seguridad.
