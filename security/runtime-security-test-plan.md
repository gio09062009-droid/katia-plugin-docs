# Plan de pruebas de seguridad — Katia Plugin Runtime

**Estado:** matriz propuesta; ninguna de estas pruebas se declara ejecutada.

## Pruebas de autorización

| Caso | Resultado esperado |
|---|---|
| Plugin no instalado | Denegar |
| Instalación desactivada | Denegar |
| Plugin no aprobado o retirado | Denegar |
| Versión distinta de la aprobada | Denegar |
| Hash/commit distinto | Denegar |
| Acción sin permisos requeridos | Denegar |
| Permiso solicitado pero no concedido | Denegar |
| Parámetro intenta agregar permisos | Denegar |
| Prueba de dispositivo vencida | Denegar |
| Prueba de dispositivo reutilizada | Denegar |
| Firma de dispositivo inválida | Denegar |
| Acción y payload no coinciden con el desafío | Denegar |

## Pruebas de manifiesto y paquete

- Rechazar campos desconocidos.
- Rechazar IDs, versiones, rutas y métodos inválidos.
- Rechazar rutas absolutas, traversal y rutas con segmentos ambiguos.
- Rechazar manifiestos sobredimensionados y paquetes fuera de límites.
- Rechazar rutas duplicadas y tipos de archivo no permitidos.
- Confirmar que analizar un paquete nunca ejecuta sus instrucciones.
- Confirmar que el hash calculado coincide con el contenido almacenado y aprobado.

## Pruebas de administración

- Solicitudes sin token y con token incorrecto reciben 401.
- El token no aparece en respuestas, logs ni mensajes de error.
- Las revisiones simultáneas no permiten aprobar/rechazar dos veces la misma solicitud.
- Cada decisión registra actor, fecha, estado anterior, estado nuevo y nota.
- Un administrador no puede modificar recursos fuera del ámbito autorizado.

## Pruebas de API y operación

- Validar métodos HTTP y respuestas OPTIONS.
- Validar CORS para origen permitido, no permitido y ausencia de Origin.
- Confirmar límites de tamaño, frecuencia y timeout.
- Confirmar que errores públicos no exponen stack traces, SQL ni detalles internos.
- Confirmar request IDs y logs estructurados sin datos sensibles.
- Confirmar que una falla del proveedor externo no activa permisos ni deja instalaciones parcialmente habilitadas.

## Criterios para habilitar un despliegue

1. Todas las pruebas críticas pasan en staging.
2. El Runtime aplica el contrato de permisos en el punto real de ejecución.
3. Hay una copia de seguridad y plan de reversión.
4. La revisión de cambios es aprobada.
5. Se verifica el entorno, las bindings y los secretos sin imprimir sus valores.
6. No se conecta la nueva API a la D1 existente hasta aprobar migraciones y compatibilidad.

**Importante:** una ejecución verde de CI solo demuestra que pasaron las comprobaciones configuradas en ese workflow; no sustituye esta matriz ni una auditoría de seguridad.
