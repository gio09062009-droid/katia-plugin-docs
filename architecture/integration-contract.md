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
- No hay autenticación de proveedor configurada ni endpoints privados HTTP de publicación, instalación o administración. Sí existen componentes de repositorio D1 aislados para borradores, transición a revisión, decisiones de revisores, instalación con consentimiento y revocación; no están conectados a rutas ni a una base real.
- Existe un wrapper de autenticación y un verificador genérico JWKS/RS256 con composición probada. No se ha seleccionado proveedor, emisor, audiencia ni endpoint JWKS reales; no está conectado a rutas privadas.
- Existe un inspector ZIP básico, una prevalidación que combina el validador de manifiestos inyectado y un adaptador R2 create-only. El adaptador verifica de nuevo bytes/hash/clave antes de escribir. No descomprime, no analiza malware y no certifica la seguridad del archivo; el binding R2 no está configurado.
- CORS usa orígenes explícitos, pero no es autenticación.
- Existen migraciones D1 `0001_initial.sql` y `0002_reviewers.sql`, probadas con SQLite; no se han aplicado a una base real. La lista de revisores comienza vacía.
- Existe `src/repositories/d1-plugin-repository.js`, adaptador de lectura con consultas parametrizadas, pruebas con binding simulado y métodos para Runtime y catálogo público.
- El adaptador de lectura está conectado a las rutas públicas de catálogo, pero no existe todavía un binding D1 real. Los adaptadores de escritura/revisión/instalación son módulos aislados y no están conectados a rutas.
- R2 tampoco está configurado; existe un adaptador privado con clave derivada y escritura create-only, pero no hay bucket ni binding real.

## 4. Flujo previsto, aún no implementado

1. El desarrollador prepara un manifiesto y lo valida con el SDK.
2. El publicador inicia sesión mediante el proveedor de identidad que se apruebe y envía el paquete a un endpoint de publicación.
3. El Worker aplica límites de tamaño, valida el manifiesto, inspecciona el sobre ZIP y calcula el hash sobre los bytes recibidos.
4. Un proceso de servidor guarda el paquete en R2 privado con una clave interna; el hash se vuelve a verificar al recuperarlo.
5. El Store crea una entrada `pending`; un revisor autorizado puede aprobarla o rechazarla.
6. Una vez que D1 esté configurado y contenga registros aprobados, la API pública de catálogo podrá listarlos.
7. Una instalación autenticada crea un registro de instalación deshabilitado o pendiente de consentimiento, vinculado al principal verificado.
8. El usuario revisa los permisos solicitados y concede explícitamente un subconjunto.
9. El Runtime recibe el principal interno verificado, consulta la instalación limitada a ese usuario y carga plugin, aprobación y acción de la versión/digest exactos en cada autorización.
10. La revocación o suspensión impide nuevas autorizaciones y debe propagarse a las cachés de forma controlada.

Ninguno de estos pasos debe considerarse completamente disponible solo por existir componentes aislados.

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
- [x] Wrapper genérico de claims probado; [ ] verificador criptográfico real del proveedor.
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

1. Confirmar un proveedor de identidad adecuado para el proyecto y las condiciones de la cuenta responsable.
2. Crear y probar un entorno de identidad aislado, sin usuarios ni datos de producción.
3. Implementar y revisar el verificador criptográfico real; después conectar el wrapper a rutas privadas.
4. Crear un entorno D1 de prueba, aplicar la migración y ejecutar las pruebas de integración.
5. Implementar operaciones de escritura con autorización y auditoría.
6. Configurar R2 privado y verificar integridad de los paquetes; añadir análisis de seguridad de archivos.
7. Conectar el Store a datos de prueba, no a producción.
8. Integrar el Runtime con el repositorio D1 autenticado.
9. Ejecutar pruebas de extremo a extremo sin ejecutar código de plugins.
10. Diseñar el aislamiento de ejecución como proyecto separado y revisarlo antes de habilitarlo.

## 8. Estado honesto

Existen contratos, pruebas, una migración SQL, adaptadores aislados, un wrapper de claims, un inspector ZIP básico y rutas de lectura pública. Sin embargo, no hay proveedor de identidad real configurado, base D1 conectada, catálogo con datos reales, endpoints de publicación/instalación, descarga ni conexión con Katia AI. La lógica de repositorio para revisión, consentimiento y revocación existe pero no está desplegada. La ejecución de plugins permanece deshabilitada: el dispatcher no es un sandbox y Dynamic Workers requiere Workers Paid. Esta distinción debe mantenerse en los README y en cualquier comunicación del proyecto.
