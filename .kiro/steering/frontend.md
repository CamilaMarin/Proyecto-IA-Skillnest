# Guía de frontend de RhythmMentor

## Antes de cambiar archivos

Inspecciona el repositorio, identifica framework, comandos, convenciones y cualquier instrucción de agente existente. La arquitectura planificada es React + TypeScript + Vite, CSS propio, `fetch`, Vitest/Testing Library/MSW y Nginx en Docker; conserva el stack real si ya está creado. La referencia está en `docs/design/rhythmmentor-mockup.html`. `compose.yaml` debe mantener un origen único en demo con `/api` proxificado por Nginx; evita CORS abierto.

## Diseño

- Toma como base la dirección «Estudio nocturno» del mockup, pero diseña todas las pantallas descritas en `.kiro/specs/frontend/screens.md`.
- Paleta de referencia: tema oscuro del mockup, superficies grafito, texto claro y acento verde menta; mantener contraste suficiente.
- En pantallas anchas: navegación compacta, área principal y panel contextual donde ayude al flujo.
- En móvil: adapta navegación y apila contenido; la cuadrícula del patrón se dispone en dos filas de ocho o usa contención interna sin desbordar la página.
- Usa componentes reutilizables para formularios, lista de ejercicios, secuenciador, notas/citas, confirmación de guardado, feedback, estados de carga y errores.
- Evita emojis como iconos funcionales. Usa los recursos/iconos ya presentes o controles de texto accesibles.

## Interacción y accesibilidad

- Usa elementos HTML semánticos, etiquetas visibles, foco de teclado, estados de foco y nombres accesibles.
- Los controles deben ser utilizables con teclado y tacto; los objetivos táctiles deben tener tamaño cómodo.
- Comunica estados de reproducción y cambios importantes con texto accesible. Respeta `prefers-reduced-motion`.
- Audio: iniciar solo tras una acción explícita del usuario. Permitir pausar y detener; limpiar timers y recursos de audio al desmontar. Si Web Audio no está disponible, mostrar un mensaje entendible.
- El control de tempo debe reflejar el BPM actual y actualizar la reproducción sin crear relojes duplicados.
- Mantén intacto el objeto `SesionGenerada` recibido; el POST de guardado requiere reenviar el preview completo y `extra="forbid"`. No mezcles el tempo modificado localmente con el payload de guardado.
- `fuentes` puede estar vacío y aun así existir una sesión válida. Mostrar el texto de abstención de `respuesta` y «No encontré información de respaldo» sin fabricar citas.
- El historial no incluye `respuesta` ni `fuentes`; no las simules como datos almacenados. `patron` puede ser `null`; el secuenciador debe tolerarlo.
- Prevenir doble envío al guardar; solo enviar después de una confirmación explícita. Normalizar errores API en una capa común.
- La pregunta libre no tiene ruta HTTP aún; cualquier UI de preguntas debe quedar fuera del MVP y protegida tras la implementación real de `/api/v1/ask`.

## Calidad de implementación

- Separa presentación, estado de interacción y fixtures de sesión.
- No agregues dependencias, backend, telemetría ni autenticación sin una necesidad demostrada.
- Usa datos de ejemplo coherentes y evita aparentar que el progreso guardado es persistente.
- No alteres la referencia visual salvo que una decisión de implementación lo requiera; documenta cualquier divergencia.
