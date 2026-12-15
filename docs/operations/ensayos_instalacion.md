# Registro de ensayos de instalación limpia


### Ensayo del 23/10/2026

- **Encontrado:** El README no incluía una alternativa con python3 para macOS/Linux ni explicaba la configuración de la comparativa de modelos.
- **Corregido:** Se documentaron los comandos multiplataforma, la instrucción de sistema, response_schema=None y el paso del modelo desde MODELOS. En consumir_gemini.py se configuró gemini-3.5-flash-lite con las tarifas registradas en ese momento.
- **Resultado:** La instalación y ejecución completas en un entorno limpio quedaron pendientes de validar tras esos cambios. La disponibilidad de modelos y las tarifas deben verificarse con el proveedor antes de cada comparativa.

### Ensayo del 24/10/2026

- **Encontrado:** No se encontraron problemas durante la instalación limpia.
- **Corregido:** No fue necesario realizar correcciones adicionales.
- **Resultado:** La instalación y ejecución del proyecto se completaron satisfactoriamente en un entorno limpio.

### Ensayo tras la integración del Gate 2

- **Ensayo desde GitHub (2026-11-30):** clon directo del repositorio en macOS, Python 3.13, prueba específica de Gate 2: 7 aprobadas. La previsualización encontró 53 documentos fuente; la indexación real completó 258 chunks en 13 lotes. Hubo dos respuestas temporales 429, ambas se reintentaron con éxito. Una consulta MIDI terminó `respondida`, con cita válida a `rm_estado_midi`; latencia 1.553,50 ms y 469 tokens.
- **Verificación de venv vacío (2026-11-30):** se instaló `requirements.txt` y se ejecutó correctamente la prueba de Gate 2 en una ruta temporal nueva. También se completaron la indexación real y una consulta con cita válida desde el clon de GitHub. No se encontraron problemas.
