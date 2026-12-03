# Misión 004 — Auditoría de seguridad del ecosistema de Plugins y Skills

**Estado:** revisión estática preliminar  
**Fecha:** 2026-12-03  
**Alcance:** código desplegado inspeccionado en `katia-extensions-skills-api` y `katia-skills`, además del esquema D1 consultado.  
**No es:** una prueba de penetración, certificación, revisión exhaustiva ni validación de comportamiento en producción.

## Hallazgos positivos observados

### Plugins — `katia-extensions-skills-api`

- La revisión administrativa de Plugins y Skills comprueba `isAdmin`.
- Los envíos públicos tienen límites de frecuencia.
- El manifiesto `katia.plugin.json` tiene una lista de campos permitidos, validación de tipos y límites de longitud.
- Las acciones declaradas usan métodos HTTP permitidos y rutas relativas; se comprueba coherencia entre método y nivel de riesgo.
- Las instrucciones se obtienen desde un commit resuelto de GitHub y deben ser un archivo interno `.md` o `.txt`.
- El desafío de dispositivo usa ECDSA P-256, se vincula al contexto de la acción, expira a los 120 segundos y se consume una sola vez.
- La instalación exige que el Plugin esté aprobado y que los permisos concedidos sean un subconjunto de los solicitados.
- Las instalaciones comienzan con estado `disabled`.

### Skills — `katia-skills`

- Las operaciones de instalación requieren identidad firmada de Katia Brain.
- Se comparan ID, versión y permisos solicitados con el manifiesto almacenado.
- Los permisos concedidos deben ser subconjunto de los solicitados.
- Las instalaciones comienzan desactivadas.
- El analizador limita cantidad y tamaño de archivos, valida rutas y extensiones y no ejecuta el contenido analizado.
- Se registran eventos de instalación y cambio de estado.

## Riesgos y cuestiones pendientes

1. **Aplicación de permisos en Runtime:** guardar permisos concedidos no demuestra que cada acción los compruebe antes de ejecutarse. Es el riesgo prioritario a resolver.
2. **Identidad del dispositivo:** la clave criptográfica identifica una instalación/dispositivo, no necesariamente una persona ni una cuenta autenticada.
3. **Auditoría administrativa:** el registro de revisión de Plugins almacena decisión, fecha y nota, pero el esquema inspeccionado no muestra identidad del revisor ni historial inmutable de cambios.
4. **Errores públicos:** algunas rutas de envío devuelven mensajes de excepción al cliente. Conviene separar mensajes públicos de detalles internos.
5. **CORS:** las rutas públicas de Plugins admiten origen comodín. CORS no sustituye autenticación; revisar los orígenes necesarios y evitar exponer datos por error.
6. **Autenticación administrativa:** se observó token Bearer de administrador. No se observó segundo factor en el código revisado.
7. **Cadena de suministro:** falta una revisión más profunda de actualización, revocación, cambios de commit y procedencia de paquetes.
8. **Pruebas:** faltan evidencias de pruebas de integración y seguridad ejecutadas contra un entorno de staging.

## Acciones recomendadas

- Definir un contrato de permisos centralizado y versionado.
- Hacer que Runtime rechace por defecto cualquier acción sin permiso explícito.
- Verificar estado habilitado, aprobación vigente, versión y hash del paquete antes de cada ejecución.
- Registrar eventos de autorización y denegación sin guardar secretos.
- Añadir identidad de revisor e historial de decisiones administrativas.
- Normalizar errores públicos y registrar detalles internos con request ID.
- Revisar CORS por endpoint y documentar por qué cada origen está permitido.
- Crear pruebas negativas para permisos ausentes, revocados, expirados o manipulados.
- Desplegar únicamente después de pasar staging, revisión humana y plan de reversión.

## Límites de esta revisión

La inspección fue estática. No se enviaron solicitudes de ataque, no se modificaron Workers ni D1, no se cambiaron secretos y no se realizó despliegue. Los hallazgos deben confirmarse con pruebas automatizadas y revisión del Runtime completo.
