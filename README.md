# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Misión 013 — evaluación preliminar de proveedor de identidad.** Se comparan opciones gratuitas sin crear cuentas ni activar integraciones. El mapa de integración sigue siendo diseño; no existe conexión de producción.

## Documentos

- [Mapa de integración](architecture/integration-contract.md)
- [Evaluación de proveedor de identidad](security/auth-provider-evaluation.md)

## Repositorios relacionados

- `katia-plugin-sdk`: contrato `katia.plugin/v1` y validador de manifiestos.
- `katia-plugin-runtime`: política de permisos y puerta de autorización aislada.
- `katia-plugin-store`: contrato `katia.store/v1` y ciclo de revisión del catálogo.
- `katia-plugins-worker`: Worker de fundación con rutas de diagnóstico y contratos de seguridad/autenticación.

## Advertencia

El ecosistema sigue en desarrollo. Los contratos documentados no significan que exista autenticación, almacenamiento, descarga o ejecución integrada. No usar con plugins reales ni datos privados hasta completar las pruebas de integración y seguridad.
