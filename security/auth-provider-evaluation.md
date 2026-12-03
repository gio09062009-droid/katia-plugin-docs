# Evaluación de proveedor de identidad — M013

Fecha de revisión: 2026-12-03.
Estado: evaluación técnica preliminar; no se creó cuenta ni proyecto y no se aceptaron términos.
Alcance: autenticación de usuarios finales para Katia Plugin Ecosystem, con Worker independiente en Cloudflare y frontend estático.

## 1. Requisitos del proyecto

- Presupuesto recurrente: 0 Gs.
- Frontend estático alojado en GitHub Pages.
- Backend API separado en Cloudflare Workers.
- El Worker debe validar identidad sin exponer secretos.
- No se necesita todavía una base de datos externa para el catálogo: la arquitectura prevista evalúa D1/R2 en Cloudflare.
- No añadir complejidad ni dependencias antes de probar el flujo completo.
- El proveedor debe permitir tokens verificables en un backend propio.

## 2. Candidatos revisados

### Firebase Authentication — candidato preferente para una prueba aislada

**Ventajas técnicas**
- El plan Spark figura como gratuito y no requiere método de pago para empezar con los servicios sin costo.
- La página de precios muestra 50.000 usuarios activos mensuales para los servicios de autenticación generales; la autenticación telefónica tiene cobro por SMS.
- La documentación oficial describe cómo validar ID tokens desde un backend personalizado. Para tokens Firebase, exige RS256, clave pública cuyo `kid` coincida, `aud` igual al ID del proyecto, `iss` igual a `https://securetoken.google.com/<projectId>`, `sub` no vacío y validación de expiración/emisión.
- Esto encaja técnicamente con un Worker independiente que solo necesita verificar identidad y luego aplicar autorización propia.

**Límites y riesgos**
- Los límites publicados del plan Spark incluyen 1.000 correos diarios de verificación, 150 restablecimientos de contraseña diarios y 5 correos diarios de inicio por enlace de correo.
- La verificación estándar del ID token no equivale a una comprobación instantánea de revocación. La estrategia de expiración y revocación debe quedar documentada y probada.
- Firebase Authentication está incluido en los términos de Firebase que remiten a los términos de Google Cloud Platform. Antes de crear el proyecto o aceptar esos términos, debe revisarlos y gestionarlos el titular adulto responsable, si corresponde.

**Conclusión:** técnicamente es la opción más simple para evaluar como servicio de identidad independiente, siempre que un adulto responsable pueda revisar y aceptar los términos aplicables. No se autoriza todavía su conexión con producción.

### Supabase Auth — alternativa si se decide usar también su base de datos

**Ventajas técnicas**
- El plan Free publica 50.000 usuarios activos mensuales, 500 MB de base de datos y 1 GB de almacenamiento.
- Emite JWT y documenta verificación mediante JWKS para proyectos que usan claves asimétricas.
- Podría servir si más adelante se decide trasladar también perfiles y datos del catálogo a Postgres/Supabase.

**Límites y riesgos**
- Los proyectos Free pueden pausarse tras una semana de inactividad y el plan limita la cantidad de proyectos activos.
- La documentación indica que el endpoint JWKS no devuelve claves si el proyecto usa claves de firma asimétricas no configuradas; se debe verificar el modo de firma del proyecto. Supabase recomienda evitar el secreto compartido HS256 y preferir claves asimétricas/JWKS.
- Supabase sería una segunda plataforma de datos, mientras que la arquitectura actual del ecosistema está orientada a Cloudflare D1/R2. Eso añade complejidad y dependencia innecesarias si solo se necesita login.
- Sus términos requieren que quien acepta tenga derecho, poder y autoridad para quedar vinculado; se debe revisar la capacidad del titular adulto responsable antes de abrir un proyecto.

**Conclusión:** alternativa válida si el proyecto adopta Supabase también como plataforma de datos; no es la primera opción para autenticación aislada.

## 3. Comparación resumida

| Criterio | Firebase Authentication | Supabase Auth |
| --- | --- | --- |
| Plan gratuito publicado | Sí, Spark | Sí, Free |
| Límite Auth publicado | 50.000 MAU para auth general | 50.000 MAU |
| Verificación en Worker | RS256 + certificados públicos de Firebase | JWKS con claves asimétricas |
| Base de datos incluida | No se necesita para Auth | Postgres incluido |
| Pausa por inactividad | No indicada para Auth en la tabla consultada | Proyectos Free pueden pausarse tras 1 semana |
| Complejidad para este ecosistema | Menor si se usa solo Auth | Mayor si D1/R2 siguen siendo el backend |
| Decisión | Candidato preferente para sandbox | Alternativa condicionada |

Los límites, términos y cuotas pueden cambiar; se deben volver a comprobar justo antes de crear o configurar un proyecto.

## 4. Recomendación técnica provisional

Evaluar primero Firebase Authentication en un entorno de prueba separado, solo para emitir y verificar identidad. Mantener:
- GitHub Pages como frontend.
- Cloudflare Worker como API y punto de autorización.
- Cloudflare D1/R2 como opciones de datos/paquetes cuando se implementen.
- SDK de autenticación únicamente en el cliente.
- Verificación criptográfica de ID tokens en el Worker mediante biblioteca mantenida o primitiva estándar apropiada; nunca decodificar un JWT y confiar solo en su payload.
- Autorización de roles y propiedad de recursos completamente en el Worker.

No copiar credenciales de Admin SDK ni claves privadas al frontend o al repositorio. La clave pública de Firebase usada para verificar tokens no es un secreto, pero sí debe validarse su origen y rotación.

## 5. Condiciones antes de avanzar

1. Un adulto responsable revisa los términos aplicables y controla la creación/aceptación del proyecto cuando corresponda.
2. Confirmar que el uso previsto y la audiencia del producto cumplen los términos del proveedor.
3. Crear un proyecto de prueba aislado, sin datos reales ni credenciales de producción.
4. Probar inicio/cierre de sesión y emisión de ID token desde el frontend de prueba.
5. Implementar solo un endpoint temporal de prueba en un entorno no productivo para validar token inválido, expirado, audiencia incorrecta y emisor incorrecto.
6. Probar límites, correo de verificación y recuperación de cuenta.
7. Documentar revocación, rotación de claves, protección de sesión y privacidad.
8. Revisar el resultado antes de implementar autenticación real.

No se debe registrar un proyecto, aceptar términos, crear secretos ni solicitar datos personales en nombre del usuario desde esta evaluación.

## 6. Decisiones no tomadas

- Firebase no está conectado.
- Supabase no está conectado.
- No hay proyecto de identidad creado por esta tarea.
- No se han generado claves ni secretos.
- No hay rutas privadas implementadas.
- No se ha modificado el Worker ni la web de Katia AI de producción.

## 7. Fuentes oficiales consultadas

- Firebase Pricing: https://firebase.google.com/pricing
- Firebase Authentication limits: https://firebase.google.com/docs/auth/limits
- Firebase ID token verification: https://firebase.google.com/docs/auth/admin/verify-id-tokens
- Firebase Terms: https://firebase.google.com/terms
- Supabase Pricing: https://supabase.com/pricing
- Supabase JWT guide: https://supabase.com/docs/guides/auth/jwts
- Supabase Terms: https://supabase.com/terms
