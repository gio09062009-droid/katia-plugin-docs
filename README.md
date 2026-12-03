# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Misión 020 — alineación de contratos.** Se actualizaron los documentos para reflejar el adaptador D1 aislado, el modelo de datos y las comprobaciones por usuario y versión. El sistema todavía no está integrado ni conectado a producción.

## Documentos

- [Mapa de integración](architecture/integration-contract.md)
- [Evaluación de proveedor de identidad](security/auth-provider-evaluation.md)

## Repositorios relacionados

- `katia-plugin-sdk`: contrato `katia.plugin/v1` y validador de manifiestos.
- `katia-plugin-runtime`: política de permisos y puerta de autorización con identidad y versión exacta.
- `katia-plugin-store`: contratos de catálogo y solicitud de publicación.
- `katia-plugins-worker`: API de diagnóstico, migración D1 y adaptador de lectura aislado.

## Advertencia

El ecosistema sigue en desarrollo. Existen contratos y componentes aislados, pero no hay autenticación funcional, catálogo operativo, instalación, descarga ni ejecución integrada. No usar con plugins reales ni datos privados hasta completar las pruebas de integración y seguridad.
