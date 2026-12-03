# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Misión 025 — inspección básica de paquetes.** El Worker ya incluye un inspector ZIP limitado y cálculo SHA-256, además del catálogo público de solo lectura. Estos componentes siguen aislados: no hay proveedor de identidad configurado, base D1 conectada ni almacenamiento R2 operativo.

## Documentos

- [Mapa de integración](architecture/integration-contract.md)
- [Evaluación de proveedor de identidad](security/auth-provider-evaluation.md)

## Repositorios relacionados

- `katia-plugin-sdk`: contrato `katia.plugin/v1` y validador de manifiestos.
- `katia-plugin-runtime`: política de permisos y puerta de autorización con identidad y versión exacta.
- `katia-plugin-store`: contratos de catálogo y solicitud de publicación.
- `katia-plugins-worker`: API de diagnóstico y catálogo público, migración D1, adaptador de lectura y utilidades de seguridad aisladas.

## Advertencia

El ecosistema sigue en desarrollo. Existen contratos, pruebas y componentes aislados, pero no hay autenticación funcional, base D1 conectada, publicación, instalación, descarga ni ejecución integrada. No usar con plugins reales ni datos privados hasta completar las pruebas de integración y seguridad.
