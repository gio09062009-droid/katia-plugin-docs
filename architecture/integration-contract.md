# Contrato de integración — Katia Plugin Ecosystem

## 1. Propósito

Este documento establece los límites entre los componentes del ecosistema. Es una guía de integración, no una implementación ni una autorización para conectar el entorno de producción de Katia AI.

## 2. Componentes y autoridad

| Componente | Responsabilidad prevista | No debe hacer |
|---|---|---|
| SDK | Validar metadatos `katia.plugin/v1` y ayudar al desarrollador | Conceder permisos, autenticar autores o ejecutar código |
| Store | Mostrar versiones revisadas y conservar metadatos del catálogo | Decidir permisos de ejecución en el cliente |
| Worker | En el futuro, exponer API autenticada, validar solicitudes y acceder a servicios | Ejecutar código arbitrario dentro del contexto principal |
| Runtime | Cargar registros confiables y autorizar cada acción con identidad del usuario | Confiar en datos aportados directamente por el navegador |

La aprobación del Store y la autorización del Runtime son decisiones distintas. Un plugin publicado no tiene permiso automático para actuar.

## 3. Contratos actuales

### SDK
- Versión: `katia.plugin/v1`.
- Entrada: manifiesto JSON.
- Validador: `validatePluginManifest(manifest)`.
- Resultado: `{ valid, errors }`.
- Garantía: validación estructural y coherencia entre permisos declarados y requeridos por acciones.
- No garantiza: identidad, integridad criptográfica ni seguridad del código.

### Store
- Versión de entrada: `katia.store/v1`.
- La entrada contiene el manifiesto, datos de publicador, metadatos del paquete y estado de revisión.
- El estado `approved` solo puede ser asignado por un proceso confiable del servidor.
- El hash se calcula en el servidor a partir del archivo recibido.
- El esquema actual valida la estructura del registro; la autorización de transiciones de revisión debe imponerse en el backend.

### Runtime
- La política pura compara instalación, plugin, aprobación y permisos de acción.
- La puerta aislada recibe un principal interno con `issuer` y `subject`, además de `pluginId` y `actionId`.
- Ese principal solo puede ser creado por middleware de autenticación del lado servidor después de verificar una credencial; nunca debe copiarse desde el cuerpo, query o cabeceras controladas por el cliente.
- El repositorio debe buscar la instalación con `getInstallation({ issuer, subject, pluginId })` y devolver registros autenticados.
- La instalación debe incluir `ownerIssuer` y `ownerSubject`; la puerta comprueba que coincidan con el principal.
- Los errores o registros ausentes deben terminar en denegación.
- Este contrato no significa que ya exista un adaptador de persistencia ni middleware de identidad.

### Worker
- La versión actual solo ofrece `GET /health`, `GET /v1` y `OPTIONS`.
- No hay autenticación ni endpoints privados.
- CORS usa orígenes explícitos, pero no es autenticación.
- No hay todavía persistencia D1 ni almacenamiento R2 conectado.

## 4. Flujo previsto, aún no implementado

1. El desarrollador prepara un manifiesto y lo valida con el SDK.
2. El publicador inicia sesión mediante el proveedor de identidad que se apruebe y envía el paquete a un endpoint de publicación.
3. El Worker valida tamaño y tipo, calcula el hash y guarda el paquete en almacenamiento privado.
4. El Store crea una entrada `pending`; un revisor autorizado puede aprobarla o rechazarla.
5. El catálogo público muestra solo versiones aprobadas.
6. Una instalación autenticada crea un registro de instalación deshabilitado o pendiente de consentimiento, vinculado al principal verificado.
7. El usuario revisa los permisos solicitados y concede explícitamente un subconjunto.
8. El Runtime recibe el principal interno verificado, consulta la instalación limitada a ese usuario y verifica versión, hash, aprobación y permisos en cada acción.
9. La revocación o suspensión impide nuevas autorizaciones y debe propagarse a las cachés de forma controlada.

Ninguno de estos pasos debe considerarse disponible solo por existir este documento.

## 5. Reglas de seguridad obligatorias

- Denegar por defecto ante registros faltantes, inválidos o no disponibles.
- No confiar en IDs, roles, estados, permisos ni hashes enviados por el cliente.
- No aceptar `principal`, `issuer`, `subject` ni `ownerId` desde datos controlados por el cliente como prueba de identidad.
- Limitar cada instalación y consulta al usuario autenticado.
- Separar identidad del usuario, aprobación editorial y consentimiento de permisos.
- Mantener paquetes inmutables por versión.
- Calcular y verificar hashes en el servidor.
- No ejecutar código de terceros dentro del Worker principal ni del proceso de Katia AI.
- Limitar tamaño, tiempo, memoria, red y almacenamiento para cualquier futura ejecución aislada.
- Restringir destinos de red y evitar SSRF.
- No registrar tokens, claves ni contenido privado en logs.
- Auditar publicación, aprobación, instalación, cambios de permisos y revocación.
- No modificar el Worker de producción de Katia AI durante el desarrollo de este ecosistema.

## 6. Puertas antes de integración real

- [ ] Proveedor de identidad aprobado y términos revisados por el titular responsable.
- [ ] Middleware de autenticación con validación criptográfica, emisor, audiencia, expiración y rotación de claves.
- [ ] Adaptador de persistencia con consultas limitadas al principal autenticado.
- [ ] Migraciones y controles de acceso para los registros.
- [ ] Verificación de digest y firma con claves de confianza.
- [ ] Autenticación y autorización por recurso en el Worker.
- [ ] Flujo explícito de consentimiento y revocación.
- [ ] Pruebas de integración en entorno desechable.
- [ ] Pruebas negativas de identidad, propiedad, permisos, IDs, versiones, hashes y estados.
- [ ] Límites de recursos y aislamiento para ejecución.
- [ ] Auditoría y respuesta ante incidentes.
- [ ] Revisión de seguridad independiente.
- [ ] Plan de despliegue y rollback separado de Katia AI.

## 7. Próxima secuencia recomendada

1. Confirmar un proveedor de identidad adecuado para el proyecto y las condiciones de la cuenta responsable.
2. Crear y probar un entorno de identidad aislado, sin usuarios ni datos de producción.
3. Implementar autenticación y validación de tokens en el Worker de plugins.
4. Implementar el adaptador de persistencia con consultas por `issuer`, `subject` y recurso.
5. Conectar el Store a datos de prueba, no a producción.
6. Integrar el Runtime con un repositorio de pruebas autenticado.
7. Ejecutar pruebas de extremo a extremo sin ejecutar código de plugins.
8. Diseñar el aislamiento de ejecución como proyecto separado y revisarlo antes de habilitarlo.

## 8. Estado honesto

Existen contratos y componentes aislados, pero no un sistema integrado. No hay autenticación funcional, instalación real de plugins, catálogo operativo, ejecución segura ni conexión con Katia AI. Esta distinción debe mantenerse en los README y en cualquier comunicación del proyecto.
