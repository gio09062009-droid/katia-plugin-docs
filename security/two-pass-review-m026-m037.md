# Revisión interna de seguridad — dos pasadas

**Fecha:** 3 de diciembre de 2026  
**Alcance:** repositorios del ecosistema Katia Plugins y cambios M026–M037.  
**Tipo:** revisión interna de implementación y límites de confianza. No equivale a una auditoría independiente ni a una certificación de seguridad.

## Resultado ejecutivo

La base de código avanzó: autenticación JWKS genérica, validación de paquetes, adaptadores D1/R2, revisión, consentimiento, revocación, handlers privados y despacho de acciones versionado.

**No está listo para producción.** Los handlers privados devuelven 503 mientras falte configuración de identidad, D1 o R2. No hay proveedor de identidad seleccionado, recursos reales conectados, interfaz de consentimiento ni sandbox de ejecución. No se desplegó nada en Katia AI.

## Pasada 1 — arquitectura y límites de confianza

### Hallazgos positivos

- El verificador JWKS solo acepta RS256, usa un endpoint HTTPS configurado y limitado por hostname, y comprueba firma, emisor, audiencia y claims temporales.
- La identidad interna se deriva de claims verificados; los repositorios rechazan campos de identidad/rol no permitidos.
- El catálogo público solo expone versiones aprobadas y no devuelve claves internas ni hashes.
- Los escritores D1 usan consultas parametrizadas y limitan las operaciones al propietario autenticado.
- La revisión exige una fila en la tabla `reviewers`; la migración no crea revisores por defecto.
- La instalación requiere consentimiento explícito y limita permisos al manifiesto aprobado.
- La revocación deshabilita la instalación y limpia los permisos concedidos.
- El runtime autoriza una versión y digest exactos antes de llamar a un adaptador externo.
- El dispatcher no evalúa código ni ejecuta módulos de plugins.

### Bloqueadores de arquitectura

1. **Sandbox ausente:** el dispatcher es una frontera de orquestación, no aislamiento. La ejecución de plugins debe permanecer deshabilitada.
2. **Identidad no configurada:** no se ha seleccionado proveedor ni configurado issuer, audience o JWKS reales.
3. **D1/R2 no conectados:** las migraciones y adaptadores están probados localmente o con mocks, pero no existe integración contra recursos reales.
4. **Revisores no registrados:** la lista empieza vacía; no hay proceso administrativo de alta/revocación de revisores.
5. **Interfaz de consentimiento ausente:** el booleano de API no demuestra por sí solo que el usuario vio y entendió el publicador, versión y permisos.
6. **Sin integración con Katia AI:** no hay conexión desde la web de producción ni despliegue del Worker principal de Katia.

## Pasada 2 — entradas, fallos y operaciones

### Controles comprobados en código/pruebas

- Los handlers privados fallan cerrados cuando falta configuración.
- Los cuerpos JSON tienen límite de 8 KiB; el ZIP se limita a 50 MiB y se lee por stream.
- El servidor deriva hash, tamaño y clave R2; no acepta esos valores del cliente.
- R2 usa escritura create-only para evitar sobrescrituras de una clave existente.
- Si el resultado de D1 es incierto después de almacenar un objeto, el handler no lo borra a ciegas; deja la reconciliación para un proceso separado.
- Las decisiones de revisión y sus eventos se registran en operaciones D1 por lotes.
- La revocación limpia los permisos y deshabilita la instalación.
- La autorización denegada nunca llama al ejecutor; el dispatcher también limita y sanea entrada/salida JSON.
- Los cambios recientes del Worker y Runtime pasaron sus comprobaciones automatizadas de sintaxis y pruebas. Las pruebas SQLite verifican migraciones y transiciones de estado.

### Riesgos y trabajo pendiente antes de habilitar rutas

| Prioridad | Hallazgo | Acción requerida |
|---|---|---|
| Bloqueante | No hay sandbox real | Mantener ejecución deshabilitada hasta elegir, financiar y revisar un entorno aislado |
| Alta | No hay integración real de proveedor/D1/R2 | Probar en staging con cuentas y datos de prueba |
| Alta | No hay limitación de tasa aplicada a rutas privadas | Añadir rate limiting por identidad y protección de abuso antes de habilitar |
| Alta | No existe interfaz de consentimiento | Mostrar identidad del plugin, publicador, versión, descripción y permisos antes de confirmar |
| Media | No hay análisis antimalware ni validación completa del archivo ZIP | Añadir inspección de archivos antes de aceptar paquetes reales |
| Media | No existe reconciliación automática de objetos R2 huérfanos | Crear proceso seguro que compruebe referencias D1 antes de eliminar |
| Media | El verificador consulta JWKS en cada autenticación | Evaluar caché de claves, límites y manejo de disponibilidad bajo pruebas |
| Media | El validador SDK está copiado en el Worker | Mantener pruebas de paridad y sincronizar cada cambio del contrato SDK |
| Media | No hay endpoint de descarga/listado de instalaciones | No prometer estas funciones en la interfaz hasta implementarlas |

## Puertas de despliegue

- [ ] Revisar proveedor, términos y configuración de cuenta con el titular adulto responsable.
- [ ] Configurar identidad solo en staging y probar tokens reales del proveedor elegido.
- [ ] Crear D1 de prueba y aplicar ambas migraciones.
- [ ] Crear R2 privado de prueba y verificar escritura, metadatos e integridad.
- [ ] Aplicar rate limiting, límites de concurrencia y protección de abuso.
- [ ] Registrar revisores mediante un proceso administrativo controlado.
- [ ] Implementar interfaz de publicación y consentimiento.
- [ ] Ejecutar pruebas end-to-end negativas y positivas en staging.
- [ ] Completar revisión independiente.
- [ ] Mantener ejecución deshabilitada hasta que exista un sandbox aprobado y económicamente viable.
- [ ] Obtener autorización explícita antes de cualquier despliegue en producción.

## Conclusión

La infraestructura de código está más completa, pero el sistema sigue siendo una **base de desarrollo**, no un marketplace operativo. La decisión segura es mantener el catálogo y los handlers privados en estado controlado, sin ejecutar plugins ni conectar Katia AI de producción, hasta cerrar los bloqueadores anteriores.
