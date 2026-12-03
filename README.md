# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Misión 022 — catálogo público de solo lectura.** El Worker ya contiene rutas para consultar metadatos de plugins aprobados, pero necesitan una base D1 conectada para devolver datos reales. No hay autenticación, publicación, instalación ni conexión con producción.

## Documentos

- [Mapa de integración](architecture/integration-contract.md)
- [Evaluación de proveedor de identidad](security/auth-provider-evaluation.md)

## Repositorios relacionados

- `katia-plugin-sdk`: contrato `katia.plugin/v1` y validador de manifiestos.
- `katia-plugin-runtime`: política de permisos y puerta de autorización con identidad y versión exacta.
- `katia-plugin-store`: contratos de catálogo y solicitud de publicación.
- `katia-plugins-worker`: API de diagnóstico y catálogo público, migración D1 y adaptador de lectura.

## Advertencia

El ecosistema sigue en desarrollo. Existen contratos, pruebas y componentes aislados, pero no hay autenticación funcional, base D1 conectada, publicación, instalación, descarga ni ejecución integrada. No usar con plugins reales ni datos privados hasta completar las pruebas de integración y seguridad.
