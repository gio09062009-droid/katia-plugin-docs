# Decisión de arquitectura — ejecución aislada de plugins

**Estado: ejecución deshabilitada.** Este documento selecciona una opción técnica candidata, no autoriza un despliegue ni activa ejecución.

## Requisito

Los paquetes de plugins son contenido de terceros y deben tratarse como no confiables. Ningún plugin puede ejecutarse dentro del Worker HTTP principal, dentro de Katia AI ni en el mismo contexto que contiene credenciales o bindings de datos.

El entorno futuro debe:
- Cargar únicamente el paquete de la versión aprobada y su SHA-256 exacto.
- Verificar integridad antes de cargar módulos.
- No recibir secretos, variables de entorno, bindings D1/R2 ni datos de otros usuarios.
- Bloquear el acceso de red por defecto.
- Aplicar límites de CPU, memoria, duración, concurrencia, tamaño de entrada y salida.
- Exponer capacidades pequeñas y explícitas mediante una interfaz controlada.
- Terminar o reciclar el contexto de ejecución de forma segura.
- Producir logs redactados, métricas y trazabilidad por solicitud.

## Candidata para plugins JavaScript: Cloudflare Dynamic Workers

La documentación oficial describe Dynamic Workers como Workers aislados que pueden cargar y ejecutar código arbitrario en tiempo de ejecución. El Worker anfitrión controla qué bindings recibe cada Worker dinámico y si puede acceder a la red.

Documentación oficial:
- [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/)
- [Getting started](https://developers.cloudflare.com/dynamic-workers/getting-started/)
- [Bindings](https://developers.cloudflare.com/dynamic-workers/usage/bindings/)
- [Egress control](https://developers.cloudflare.com/dynamic-workers/usage/egress-control/)
- [Limits](https://developers.cloudflare.com/dynamic-workers/usage/limits/)
- [Pricing](https://developers.cloudflare.com/dynamic-workers/pricing/)

Configuración de seguridad candidata:
1. Usar una identidad estable para cada versión inmutable del paquete.
2. Entregar solo los módulos y datos mínimos necesarios para una acción.
3. No pasar bindings de D1, R2, secretos ni credenciales al código del plugin.
4. Establecer `globalOutbound: null` para bloquear `fetch()` y `connect()` desde el plugin.
5. Si una función requiere red en el futuro, permitirla únicamente mediante un gateway que valide destinos, métodos, tamaños y límites; nunca habilitar salida libre.
6. Imponer límites de recursos y tiempos en la capa anfitriona y en el entorno dinámico.
7. Aplicar autorización en cada acción, no solo al instalar el plugin.

### Restricción económica

La documentación de precios indica que Dynamic Workers solo está disponible en el plan Workers Paid y que su uso tiene dimensiones de facturación propias, además de solicitudes y CPU. Por tanto, no es una opción que podamos desplegar bajo el presupuesto actual de cero guaraníes.

No se debe activar un plan, crear recursos facturables ni aceptar condiciones de servicio como parte de esta misión. Cualquier decisión de cuenta, términos o facturación requiere revisión y autorización del titular adulto responsable.

## Alternativas y límites

- El Sandbox SDK está orientado a entornos Linux/contenedores y herramientas de shell. No es necesario para el primer alcance de plugins JavaScript y no se selecciona ahora.
- Ejecutar plugins con `eval`, `new Function`, imports dinámicos dentro del Worker principal, un iframe o un Web Worker del navegador no constituye el aislamiento de servidor requerido.
- Una máquina local o un emulador de desarrollo no es un sustituto de un entorno de producción multiusuario.
- No se ha confirmado una alternativa gratuita que proporcione el aislamiento y los controles necesarios para ejecutar paquetes de terceros.

## Decisión actual

**Katia Plugins permanece en modo catálogo/gestión, sin ejecutar código de plugins.** Se pueden continuar desarrollando manifiestos, revisión, consentimiento, revocación y autorización; las acciones de terceros deben permanecer deshabilitadas.

La interfaz y la API deben comunicar claramente que un plugin puede estar listado o instalado sin ser ejecutable.

## Puertas para reconsiderar ejecución

- [ ] Presupuesto y proveedor de ejecución aprobados por el titular responsable.
- [ ] Cuenta y términos revisados por un adulto responsable.
- [ ] Prueba aislada con un paquete de laboratorio, sin datos ni secretos reales.
- [ ] Prueba negativa de acceso a bindings, red, filesystem y datos ajenos.
- [ ] Límites de CPU, memoria, tiempo, concurrencia y tamaño comprobados.
- [ ] Verificación de digest en el punto de carga del paquete.
- [ ] Pruebas de revocación y suspensión durante el ciclo de vida.
- [ ] Revisión independiente de seguridad.
- [ ] Plan de costes, monitorización, rollback y respuesta ante incidentes.

Hasta completar todas estas puertas, no conectar ningún ejecutor a la API ni a Katia AI.
