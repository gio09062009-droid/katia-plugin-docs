# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Estado verificado — 3 de diciembre de 2026.** La web de Katia AI está conectada al catálogo público de solo lectura del Worker existente `katia-extensions-skills-api`, usando `GET /api/plugins/catalog`. El endpoint responde correctamente, pero actualmente no hay Plugins aprobados para mostrar. Esta integración no habilita envíos, instalaciones, activación ni ejecución desde la web.

El repositorio `katia-plugins-worker` contiene una arquitectura nueva y separada: contratos, validadores, adaptadores y pruebas locales para publicación, revisión, instalación con consentimiento y revocación. **Ese Worker nuevo todavía no está desplegado** y sus rutas privadas permanecen deshabilitadas mientras falten sus propios bindings D1/R2 y la configuración real de identidad JWKS. No confundirlo con el Worker existente que sirve el catálogo público.

Katia AI integra únicamente una vista de catálogo público de solo lectura. Todavía no hay interfaz de consentimiento ni administración de revisores operativa, ni integración end-to-end del Worker nuevo contra servicios reales.

La ejecución de plugins permanece deshabilitada: el dispatcher del Runtime no es un sandbox ni ejecuta código de terceros.

## Documentos

- [Mapa de integración](architecture/integration-contract.md)
- [Evaluación de proveedor de identidad](security/auth-provider-evaluation.md)
- [Decisión de ejecución aislada](architecture/execution-runtime-decision.md)
- [Contrato HTTP privado v1](api/private-api-v1.md)
- [OpenAPI v1](api/openapi-v1.yaml)
- [Revisión interna de seguridad en dos pasadas](security/two-pass-review-m026-m037.md)

## Repositorios relacionados

- `katia-plugin-sdk`: contrato `katia.plugin/v1` y validador de manifiestos.
- `katia-plugin-runtime`: política de permisos y puerta de autorización con identidad y versión exacta; dispatcher sin sandbox.
- `katia-plugin-store`: contratos de catálogo y solicitud de publicación.
- `katia-plugins-worker`: API de diagnóstico y catálogo público, handlers privados cableados pero no activados, migraciones D1 y adaptadores D1/R2.

## Advertencia

El ecosistema sigue en desarrollo y no es un marketplace operativo. Katia AI está conectada al catálogo público del Worker existente, pero el catálogo no contiene Plugins aprobados y la web no permite instalarlos ni ejecutarlos. El Worker nuevo del repositorio `katia-plugins-worker` no está desplegado; sus recursos D1/R2 y la identidad real siguen pendientes. No usar con plugins reales ni datos privados hasta completar staging, pruebas end-to-end, controles operativos y revisión independiente. No habilitar ejecución de plugins sin un sandbox aprobado.
