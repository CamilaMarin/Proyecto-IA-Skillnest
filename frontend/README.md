# Frontend de RhythmMentor

Aplicación React, TypeScript y Vite para generar y revisar sesiones de práctica, consultar notas y fuentes, reproducir patrones de 16 pasos, confirmar guardados y revisar historial/progreso. Consume la API con rutas relativas `/api/v1`; Nginx hace de proxy en Docker Compose.

## Desarrollo local

Desde esta carpeta:

```bash
npm ci
npm run dev
```

Vite sirve la aplicación en su puerto de desarrollo y proxifica `/api` a la API local configurada en `vite.config.ts`. Para producción, Compose construye los archivos estáticos y los sirve con Nginx.

## Comandos

- `npm run build`: comprobación TypeScript y build de Vite.
- `npm test`: pruebas de componentes y cliente API con Vitest/MSW.
- `npm run preview`: previsualiza el build local.

La configuración de API, errores, componentes y audio está bajo `src/`. Consulta el [README principal](../README.md) para levantar API y frontend juntos.
