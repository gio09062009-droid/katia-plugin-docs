# Contrato de integración — Katia Plugin Ecosystem

## 1. Propósito

Este documento establece los límites entre los cuatro componentes del ecosistema. Es una guía de integración, no una implementación ni una autorización para conectar el entorno de producción de Katia AI.

## 2. Componentes y autoridad

| Componente | Responsabilidad | No debe hacer |
|---|---|---|
| SDK | Validar metadatos `katia.plugin/v1` y ayudar al desarrollador | Conceder permisos, autenticar autores o ejecutar código |
| Store | Mostrar versiones revisadas y conservar metadatos del catálogo | Decidir permisos de ejecución en el cliente |
| Worker | Exponer API autenticada, validar solicitudes y acceder a servicios | Ejecutar código arbitrario dentro del contexto principal |
| Runtime | Cargar registros confiables y autorizar cada acción | Confiar en datos aportados directamente por el navegador |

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

### Runtime
- La política pura compara instalación, plugin, aprobación y permisos de acción.
- La puerta aislada obtiene los registros mediante un repositorio inyectado.
- El repositorio debe autenticar y validar los registros antes de devolverlos.
- Los errores o registros ausentes deben terminar en denegación.

### Worker
- La versión actual solo ofrece `GET /health` y `GET /v1`.
- CORS usa orígenes explícitos, pero no es autenticación.
- No hay todavía endpoints privados, persistencia D1 ni almacenamiento R2 conectado.

## 4. Flujo previsto, aún no implementado

1. El desarrollador prepara un manifiesto y lo valida con el SDK.
2. El publicador autenticado envía el paquete a un endpoint de publicación.
3. El Worker valida tamaño y tipo, calcula el hash y guarda el paquete en almacenamiento privado.
4. El Store crea una entrada `pending`; un revisor autorizado puede aprobarla o rechazarla.
5. El catálogo público muestra solo versiones aprobadas.
6. Una instalación autenticada crea un registro de instalación deshabilitado o pendiente de consentimiento.
7. El usuario revisa los permisos solicitados y concede explícitamente un subconjunto.
8. El Runtime recupera los registros confiables y verifica identidad, versión, hash, aprobación y permisos en cada acción.
9. La revocación o suspensión impide nuevas autorizaciones y debe propagarse a las cachés de forma controlada.

Ninguno de estos pasos debe considerarse disponible solo por existir este documento.

## 5. Reglas de seguridad obligatorias

- Denegar por defecto ante registros faltantes, inválidos o no disponibles.
- No confiar en IDs, roles, estados, permisos ni hashes enviados por el cliente.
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

- [ ] Adaptador autenticado para registros del Store.
- [ ] Persistencia con migraciones y controles de acceso.
- [ ] Verificación de digest y firma con claves de confianza.
- [ ] Autenticación y autorización por recurso en el Worker.
- [ ] Flujo explícito de consentimiento y revocación.
- [ ] Pruebas de integración en entorno desechable.
- [ ] Pruebas negativas de permisos, IDs, versiones, hashes y estados.
- [ ] Límites de recursos y aislamiento para ejecución.
- [ ] Auditoría y respuesta ante incidentes.
- [ ] Revisión de seguridad independiente.
- [ ] Plan de despliegue y rollback separado de Katia AI.

## 7. Próxima secuencia recomendada

1. Terminar el adaptador de persistencia en entorno de pruebas.
2. Diseñar autenticación del Worker antes de añadir rutas privadas.
3. Conectar el Store a datos de prueba, no a producción.
4. Integrar el Runtime con un repositorio de pruebas autenticado.
5. Ejecutar pruebas de extremo a extremo sin ejecutar código de plugins.
6. Diseñar el aislamiento de ejecución como proyecto separado y revisarlo antes de habilitarlo.

## 8. Estado honesto

A fecha de esta misión, existen contratos y componentes aislados, pero no un sistema integrado. No hay instalación real de plugins, catálogo operativo, ejecución segura ni conexión con Katia AI. Esta distinción debe mantenerse en los README y en cualquier comunicación del proyecto.
