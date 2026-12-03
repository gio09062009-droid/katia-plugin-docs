# Katia Plugin Ecosystem — documentación

Documentación de arquitectura y contratos del ecosistema de plugins de Katia.

## Estado

**Misión 038 — conciliación del estado real.** El Worker tiene catálogo público y handlers privados conectados en el código. Las rutas privadas permanecen desactivadas con respuesta 503 mientras no existan los bindings D1/R2 y la configuración de identidad JWKS requeridos. No hay recursos reales conectados ni despliegue del Worker.

Los repositorios contienen contratos, validadores, adaptadores y pruebas locales para publicación en borrador, revisión, instalación con consentimiento y revocación. No hay interfaz de consentimiento ni administración de revisores, rate limiting aplicado, integración end-to-end contra servicios reales ni conexión con Katia AI.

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

El ecosistema sigue en desarrollo y no es un marketplace operativo. No hay proveedor de identidad, D1 o R2 reales configurados ni despliegue del Worker. Katia AI ya contiene una interfaz de catálogo público de solo lectura, pero todavía no está conectada a un Worker de Plugins operativo. No usar con plugins reales ni datos privados hasta completar staging, pruebas end-to-end, controles operativos y revisión independiente. No habilitar ejecución de plugins sin un sandbox aprobado.


## Vista previa del centro de plugins

Existe una maqueta web independiente en [prototypes/plugin-center.html](prototypes/plugin-center.html). Permite consultar únicamente el catálogo público mediante HTTPS y renderiza los datos como texto seguro. No incluye inicio de sesión, publicación, consentimiento real, instalación, descarga ni ejecución. Requiere que el operador introduzca la URL real del Worker; no presupone un hostname ni contiene credenciales. Es una maqueta de interfaz, no una integración con Katia AI ni una función lista para producción.
