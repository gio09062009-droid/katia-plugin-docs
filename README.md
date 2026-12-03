# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Misión 034 — decisión de ejecución aislada.** El ecosistema ya tiene adaptadores aislados para publicación en borrador, revisión, instalación con consentimiento y revocación, además de prevalidación de paquetes y almacenamiento R2 create-only. No hay proveedor de identidad real ni D1/R2 conectado. Los handlers privados están cableados en el Worker, pero devuelven 503 hasta que exista toda la configuración confiable. La ejecución de plugins permanece deshabilitada porque no hay sandbox desplegado y la opción candidata Dynamic Workers requiere Workers Paid.

## Documentos

- [Mapa de integración](architecture/integration-contract.md)
- [Evaluación de proveedor de identidad](security/auth-provider-evaluation.md)
- [Decisión de ejecución aislada](architecture/execution-runtime-decision.md)
- [Contrato HTTP privado v1](api/private-api-v1.md)
- [OpenAPI v1](api/openapi-v1.yaml)
- [Revisión interna de seguridad en dos pasadas](security/two-pass-review-m026-m037.md)

## Repositorios relacionados

- `katia-plugin-sdk`: contrato `katia.plugin/v1` y validador de manifiestos.
- `katia-plugin-runtime`: política de permisos y puerta de autorización con identidad y versión exacta.
- `katia-plugin-store`: contratos de catálogo y solicitud de publicación.
- `katia-plugins-worker`: API de diagnóstico y catálogo público, migración D1, adaptador de lectura y utilidades de seguridad aisladas.

## Advertencia

El ecosistema sigue en desarrollo. Existen contratos, pruebas y componentes aislados, pero no hay autenticación de proveedor configurada, base D1 conectada, endpoints HTTP privados ni conexión con Katia AI. La lógica de repositorio para revisión/consentimiento existe, pero la ejecución de plugins sigue deshabilitada. No usar con plugins reales ni datos privados hasta completar las pruebas de integración y seguridad.
