# Contrato de permisos para Katia Plugins

**Estado:** propuesta de diseño; no implementada ni desplegada.

## Principio

El Runtime debe aplicar el principio de denegación por defecto. Un permiso declarado o almacenado no autoriza por sí solo una acción. La acción solo puede continuar si coinciden el estado de instalación, la aprobación vigente, la versión, el paquete y los permisos concedidos.

## Conjuntos de permisos

- `requestedPermissions`: permisos declarados por el manifiesto aprobado.
- `grantedPermissions`: subconjunto aceptado explícitamente por el usuario.
- `requiredPermissions`: permisos que necesita la acción concreta que se intenta ejecutar.

Condición necesaria:

`requiredPermissions ⊆ grantedPermissions ⊆ requestedPermissions`

Si no se puede demostrar esta condición, se deniega la acción.

## Comprobaciones obligatorias antes de ejecutar

1. Identificar el Plugin y la instalación del dispositivo autenticado.
2. Confirmar que la instalación existe y su estado es `enabled`.
3. Confirmar que la versión y el commit/hash corresponden al paquete aprobado.
4. Confirmar que la aprobación no fue revocada.
5. Resolver los permisos requeridos por la acción desde una definición confiable del catálogo, no desde parámetros libres enviados por el Plugin.
6. Comprobar la inclusión de conjuntos indicada arriba.
7. Validar método, ruta, esquema de entrada y límites de tamaño.
8. Aplicar límites de frecuencia y tiempo de ejecución.
9. Registrar autorización o denegación con request ID, Plugin, versión, acción y permisos; nunca registrar tokens, claves privadas ni secretos.

## Reglas de seguridad

- No inferir permisos a partir del nombre o descripción de una acción.
- No permitir que el Plugin eleve sus propios permisos.
- No aceptar `approved: true` del cliente como prueba de aprobación administrativa; la aprobación debe verificarse en el servidor.
- Desactivar la instalación al actualizar versión o cambiar el hash.
- Revocar acceso si la publicación se rechaza, retira o deja de estar aprobada.
- No ejecutar código arbitrario descargado desde repositorios. Preferir acciones declarativas procesadas por el Runtime.
- Las operaciones de escritura o efectos externos deben requerir consentimiento explícito y permisos específicos.
- La interfaz debe mostrar qué datos se usarán y qué efecto tendrá la acción antes de pedir consentimiento.

## Ejemplo abstracto

Si una acción requiere `profile.read` y `calendar.write`, pero la instalación solo tiene `profile.read`, el Runtime debe denegarla sin intentar ejecutar ninguna parte de la acción.

## No cubierto todavía

Este contrato no define todavía un catálogo final de permisos, OAuth, almacenamiento de secretos, sandbox de código ni modelo multiusuario. Esos temas requieren decisiones de arquitectura y pruebas antes de implementarse.
