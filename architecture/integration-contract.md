# Contrato de integración — Katia Plugin Ecosystem

## 1. Propósito

Este documento establece los límites entre los componentes del ecosistema. Es una guía de integración, no una implementación ni una autorización para conectar el entorno de producción de Katia AI.

## 2. Componentes y autoridad

| Componente | Responsabilidad prevista | No debe hacer |
|---|---|---|
| SDK | Validar metadatos `katia.plugin/v1` y ayudar al desarrollador | Conceder permisos, autenticar autores o ejecutar código |
| Store | Mostrar versiones revisadas y conservar metadatos del catálogo | Decidir permisos de ejecución en el cliente |
| Worker | Exponer API de diagnóstico y lectura pública; en el futuro, API autenticada de publicación e instalaciones | Ejecutar código arbitrario dentro del contexto principal |
| Runtime | Cargar registros confiables y autorizar cada acción con identidad del usuario | Confiar en datos aportados directamente por el navegador |

La aprobación del Store y la autorización del Runtime son decisiones distintas. Un plugin publicado no tiene permiso automático para actuar.

## 3. Contratos y componentes disponibles

### SDK
- Versión: `katia.plugin/v1`.
- Entrada: manifiesto JSON.
- Validador: `validatePluginManifest(manifest)`.
- Resultado: `{ valid, errors }`.
- Garantía: validación estructural y coherencia entre permisos declarados y requeridos por acciones.
- No garantiza: identidad, integridad criptográfica ni seguridad del código.

### Compatibilidad del Worker GitHub legado

El ecosistema tiene dos implementaciones de Worker y no deben confundirse:

- `katia-extensions-skills-api` es el Worker legado desplegado y conectado al catálogo de solo lectura de Katia AI.
- `katia-plugins-worker` es el Worker nuevo, independiente, que consume el contrato canónico `katia.plugin/v1` y requiere D1/R2/identidad configurados.

El formato histórico `manifest_version: "1.0"` pertenece al importador legado. La rama de desarrollo del PR #2 en `katia-extensions` añade un adaptador de compatibilidad para aceptar `apiVersion: "katia.plugin/v1"`: valida permisos por acción, usa `instructions.md` en la raíz como instrucciones declarativas y normaliza acciones sin transporte explícito a GET/read. No ejecuta código de repositorios ni permite destinos de red definidos por el manifiesto.

**Estado:** este adaptador está en una rama/PR de desarrollo; el Worker desplegado no lo tiene hasta que el cambio sea revisado, fusionado y desplegado de forma independiente. No declarar compatibilidad de producción antes de comprobar la versión desplegada.

### Store
- Versión de entrada: `katia.store/v1`.
- Registro de catálogo: `schemas/catalog-entry.v1.schema.json`.
- Solicitud del publicador: `schemas/publisher-submission.v1.schema.json`.
- El cliente solo envía el manifiesto; identidad del publicador, digest, tamaño y estado de revisión se derivan en el servidor.
- El estado `approved` solo puede ser asignado por un proceso confiable del servidor.
- Los esquemas validan estructura; la autorización de transiciones de revisión debe imponerse en el backend.

### Runtime
- La política pura compara instalación, plugin, aprobación y permisos de acción.
- La puerta aislada recibe un principal interno con `issuer` y `subject`, además de `pluginId` y `actionId`.
- Ese principal solo puede ser creado por middleware de autenticación del lado servidor después de verificar una credencial; nunca debe copiarse desde el cuerpo, query o cabeceras controladas por el cliente.
- La puerta carga primero la instalación con `getInstallation({ issuer, subject, pluginId })`.
- Después carga plugin, aprobación y acción usando la versión exacta y el digest de esa instalación:
  - `getPlugin({ pluginId, version })`
  - `getApproval({ pluginId, version, packageSha256 })`
  - `getAction({ pluginId, version, actionId })`
- La instalación debe incluir `ownerIssuer`, `ownerSubject`, `version` y `hash`; la puerta comprueba la propiedad y usa esa versión/digest para evitar mezclar versiones.
- Los errores o registros ausentes deben terminar en denegación. Cuando autoriza, la puerta devuelve además la versión exacta y el SHA-256 del paquete autorizado. El dispatcher del Runtime exige esos valores y solo después llama a un adaptador externo; limita y sanea entrada/salida JSON. Ese dispatcher no es un sandbox y nunca carga ni evalúa código de plugins.

### Worker y persistencia
- La API HTTP implementa `GET /health`, `GET /v1`, `GET /v1/catalog`, `GET /v1/catalog/:pluginId` y `OPTIONS`.
- Las rutas de catálogo son públicas y de solo lectura; solo muestran versiones aprobadas y no exponen hashes ni claves R2.
- El catálogo valida paginación e IDs. Si no hay binding D1 o la consulta falla, responde `503 CATALOG_UNAVAILABLE`.
- Los handlers HTTP privados de publicación, revisión, instalación y revocación están conectados al Worker, pero permanecen deshabilitados (503) mientras falte cualquier configuración de identidad JWKS, D1 o R2. No hay proveedor ni bindings reales configurados. Sí existen componentes de repositorio D1 aislados para borradores, transición a revisión, decisiones de revisores, instalación con consentimiento y revocación; no están conectados a rutas ni a una base real.
- Existe un wrapper de autenticación y un verificador genérico JWKS/RS256 con composición probada. No se ha seleccionado proveedor, emisor, audiencia ni endpoint JWKS reales; no está conectado a rutas privadas.
- Existe un inspector ZIP básico, una prevalidación que combina el validador de manifiestos inyectado y un adaptador R2 create-only. El adaptador verifica de nuevo bytes/hash/clave antes de escribir. No descomprime, no analiza malware y no certifica la seguridad del archivo; el binding R2 no está configurado.
- CORS usa orígenes explícitos, pero no es autenticación.
- Existen migraciones D1 `0001_initial.sql` y `0002_reviewers.sql`, probadas con SQLite; no se han aplicado a una base real. La lista de revisores comienza vacía.
- Existe `src/repositories/d1-plugin-repository.js`, adaptador de lectura con consultas parametrizadas, pruebas con binding simulado y métodos para Runtime y catálogo público.
- El adaptador de lectura está conectado a las rutas públicas de catálogo del Worker nuevo, pero ese Worker no está desplegado y no tiene un binding D1 real. Los adaptadores de escritura/revisión/instalación son módulos aislados y no están conectados a rutas.
- R2 tampoco está configurado; existe un adaptador privado con clave derivada y escritura create-only, pero no hay bucket ni binding real.

## 4. Flujo previsto y estado real

1. El desarrollador prepara un manifiesto y lo valida con el SDK. **Contrato y validador disponibles.**
2. Un publicador autenticado prepara manifiesto y paquete. **Hay prevalidación de manifiesto/ZIP, pero no existe endpoint privado ni proveedor de identidad configurado.**
3. El servidor deriva el SHA-256, tamaño y clave interna. **Implementado en componentes aislados; no hay binding R2 real.**
4. El paquete se guarda en R2 privado. **Existe adaptador create-only, pero no se ha creado ni enlazado un bucket.**
5. El D1 writer crea un borrador vinculado al principal verificado; el propietario puede solicitar revisión. **Repositorios aislados y probados, sin D1 real ni rutas HTTP.**
6. Un revisor incluido en la tabla `reviewers` puede aprobar, rechazar o suspender una versión. **Migración y lógica implementadas; la tabla real no existe y comienza vacía.**
7. El catálogo público muestra solo versiones aprobadas. **Rutas de lectura disponibles, pero sin datos reales por falta de D1.**
8. El usuario revisa permisos y concede explícitamente un subconjunto al instalar una versión aprobada. **Lógica de repositorio implementada; falta interfaz y endpoint.**
9. El usuario puede revocar la instalación; la operación deshabilita la instalación y limpia permisos. **Lógica de repositorio implementada; falta interfaz y endpoint.**
10. El Runtime autoriza cada acción contra el principal, la instalación, la aprobación, la versión y el digest exactos. **Puerta y dispatcher probados, sin repositorio real conectado ni ejecutor aislado.**

La existencia de módulos y pruebas no significa que el flujo esté disponible para usuarios. Hasta conectar servicios de prueba y endpoints privados, el ecosistema sigue en modo desarrollo.

## 5. Reglas de seguridad obligatorias

- Denegar por defecto ante registros faltantes, inválidos o no disponibles.
- No confiar en IDs, roles, estados, permisos ni hashes enviados por el cliente.
- No aceptar `principal`, `issuer`, `subject` ni `ownerId` desde datos controlados por el cliente como prueba de identidad.
- Limitar cada instalación y consulta al usuario autenticado.
- Consultar cada versión por su identidad inmutable y digest.
- Separar identidad del usuario, aprobación editorial y consentimiento de permisos.
- Mantener paquetes inmutables por versión.
- Calcular y verificar hashes en el servidor.
- La firma inicial ZIP no reemplaza un análisis completo del archivo.
- No ejecutar código de terceros dentro del Worker principal ni del proceso de Katia AI.
- Limitar tamaño, tiempo, memoria, red y almacenamiento para cualquier futura ejecución aislada.
- Restringir destinos de red y evitar SSRF.
- No registrar tokens, claves ni contenido privado en logs.
- Auditar publicación, aprobación, instalación, cambios de permisos y revocación.
- No modificar el Worker de producción de Katia AI durante el desarrollo de este ecosistema.

## 6. Puertas antes de integración real

- [ ] Proveedor de identidad aprobado y términos revisados por el titular responsable.
- [x] Verificador genérico JWKS/RS256 y composición probados; [ ] seleccionar proveedor y configurar issuer, audience y JWKS reales.
- [x] Inspector ZIP básico con límite y SHA-256; [ ] análisis completo y política de paquetes.
- [x] Migración D1 inicial y pruebas locales SQLite.
- [x] Adaptador D1 de lectura, con consultas por propietario y versión, probado con binding simulado.
- [x] API pública de catálogo de solo lectura, con pruebas de rutas y paginación.
- [ ] Crear binding y base D1 solo en entorno de pruebas, aplicar migración y probar contra D1 real.
- [x] Adaptadores D1 aislados para borradores, revisión, instalación con consentimiento y revocación; [ ] integrar rutas y probar contra D1 real.
- [x] Adaptador R2 create-only con comprobación de bytes/hash; [ ] crear binding R2 privado y probar con objetos de prueba.
- [ ] Autenticación y autorización por recurso en el Worker HTTP.
- [x] Lógica de consentimiento/revocación en repositorio D1; [ ] interfaz de consentimiento y rutas HTTP.
- [ ] Pruebas de integración de extremo a extremo en entorno desechable.
- [ ] Pruebas negativas de identidad, propiedad, permisos, IDs, versiones, hashes y estados.
- [x] Dispatcher de acciones versionado y con límites JSON; [ ] proveedor sandbox real, límites de CPU/memoria/tiempo/red y revisión independiente.
- [ ] Auditoría y respuesta ante incidentes.
- [ ] Revisión de seguridad independiente.
- [ ] Plan de despliegue y rollback separado de Katia AI.

## 7. Próxima secuencia recomendada

1. Revisar con el titular adulto responsable el proveedor de identidad y las condiciones de la cuenta.
2. Seleccionar proveedor, configurar valores reales y conectar autenticación a rutas privadas solo en entorno de pruebas.
3. Crear D1 de prueba, aplicar ambas migraciones y probar adaptadores reales.
4. Configurar R2 privado de prueba y comprobar escritura, lectura e integridad.
5. Crear endpoints privados con autenticación, autorización, límites, CORS/CSRF y auditoría.
6. Construir interfaz de publicación, revisión y consentimiento.
7. Conectar Store y Runtime a recursos de prueba y ejecutar pruebas de extremo a extremo sin ejecutar código de plugins.
8. Mantener la ejecución deshabilitada. Reconsiderar Dynamic Workers solo si se aprueba un plan de pago y se completa la revisión de aislamiento descrita en `architecture/execution-runtime-decision.md`.

## 8. Estado honesto

Existen contratos, pruebas, una migración SQL, adaptadores aislados, un wrapper de claims, un inspector ZIP básico y rutas de lectura pública en el Worker nuevo, que todavía no está desplegado. **La web de Katia AI sí está conectada al catálogo público del Worker existente `katia-extensions-skills-api`**, mediante `GET /api/plugins/catalog`; esa integración es únicamente de lectura y muestra solo registros aprobados. El catálogo actual no contiene Plugins aprobados. El Worker nuevo de `katia-plugins-worker` es un proyecto distinto: no está desplegado y requiere su propia configuración de D1, R2 e identidad. No hay proveedor de identidad real configurado para ese Worker nuevo ni catálogo de pruebas poblado. Los endpoints privados del Worker nuevo permanecen deshabilitados; tampoco hay endpoint de descarga operativo. La lógica de repositorio para revisión, consentimiento y revocación existe, pero no está operativa sin servicios reales. La ejecución de plugins permanece deshabilitada: el dispatcher no es un sandbox y Dynamic Workers requiere Workers Paid. Esta distinción debe mantenerse en los README y en cualquier comunicación del proyecto.
