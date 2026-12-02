# Spec: Habla con la Máquina

## 1. Qué se construye
Prototipo de interfaz de chat en React/Next.js (TypeScript) que se comunica con un modelo de lenguaje a través de la API de Groq, haciendo visibles y medibles los datos de la conversación (consumo de tokens y métricas).

## 2. Configuración
- Modelo: `qwen/qwen3.8-27b` (configurado en un único lugar: `lib/config.ts`, junto con la URL del endpoint).
- Endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Llamada con `fetch`, sin SDK ni librerías de envoltorio.
- Cabeceras en cada petición: `Authorization: Bearer <API Key>` y `Content-Type: application/json`.
- API Key en `.env` (`NEXT_PUBLIC_GROQ_API_KEY`), nunca en el código ni en GitHub.

## 3. Los datos de la aplicación
| Dato | De dónde viene |
|---|---|
| Lista de mensajes | Los produce el usuario y la IA |
| Texto que el usuario está escribiendo | El usuario |
| Si se está esperando respuesta | Estado de la petición |
| Error (si lo hay) | Respuesta de la API o fallo de red |
| Tokens de prompt acumulados | Objeto `usage` de cada respuesta |
| Tokens de completado acumulados | Objeto `usage` de cada respuesta |
| Total de tokens acumulados | Objeto `usage` de cada respuesta |
| Métrica de la última respuesta (tiempo de respuesta) | `usage.total_time` de la respuesta |

## 4. Dónde se ejecuta cada cosa
- La llamada a la API sale desde el navegador.
- Dónde vive el estado: en un único Client Component principal (`components/chat/chat-app.tsx`), que lo pasa a sus hijos. No se usa Context API porque todos los datos se usan en una sola pantalla. El selector de estados por URL de v0 era solo una demo y se eliminó en la Fase 5.

## 5. Qué ve el usuario en cada estado
- **Cargando:** indicador "pensando…" y botón de enviar deshabilitado.
- **Con datos:** historial con mensajes del usuario y de la IA visualmente diferenciados, y panel con tokens acumulados y métrica adicional.
- **Error:** mensaje claro y legible, sin detalles técnicos, con botón "Reintentar". Mensajes distintos según el caso: clave rechazada (401), demasiadas peticiones (429), fallo del servidor (5xx), sin conexión y error inesperado.

## 6. Qué sobrevive a una recarga
- La conversación (se guarda en `localStorage`, clave `chat-session`, en un único objeto).
- Los tokens acumulados (decidido: se guardan junto con la conversación).
- Métricas de la última respuesta (decidido: se guardan junto con la conversación).
- El aviso de datos de consumo incompletos (decidido: se guarda junto con los tokens).
- El mensaje de error y el texto que se está escribiendo no se guardan.
- "Borrar conversación" vacía los mensajes, pone a cero los tokens y las métricas, reinicia el aviso de datos incompletos, limpia el error y el campo de texto, y elimina la clave de `localStorage`. Borra directamente, sin confirmación, y está deshabilitado mientras se espera una respuesta.

## 7. Decisiones tomadas en la Fase 3
- Métrica adicional elegida: tiempo de respuesta (`usage.total_time`), de la última respuesta. Unidad: segundos (confirmado en la documentación de librerías de terceros para Groq; no hay frase explícita en la documentación oficial). Mide el procesamiento en Groq, no la latencia de red del navegador.
- Texto de la IA: se muestra `choices[0].message.content` sin modificar. En dos pruebas no apareció razonamiento separado ni campos extra en `message`.
- Mensaje vacío: no se envía nada (decidido en la Fase 5).
- Formato de las respuestas: las respuestas de la IA se renderizan como Markdown (Fase 10). Los mensajes del usuario se muestran como texto plano.
- Envío de mensajes: con el botón "Enviar" o con Enter (Shift+Enter inserta un salto de línea). La hora de cada mensaje (HH:MM) se genera al crearlo.
- Si una respuesta no trae `usage` (o le faltan campos), el mensaje se muestra igualmente, no se suma nada de los campos ausentes y el panel muestra un aviso de que los totales pueden ser inferiores al consumo real. Si falta `total_time`, el tiempo de respuesta se muestra como `—`.
- Tiempo de respuesta con dos decimales; antes de la primera respuesta se muestra un guion (`—`) y los tokens a 0.

## 8. Decisiones tomadas en la Fase 6
- "Reintentar" reenvía el historial actual a la API, sin duplicar el mensaje del usuario.
- Mientras se espera respuesta, se ignora cualquier envío nuevo (botón y Enter).
- El aviso de error desaparece al enviar otro mensaje o al pulsar "Reintentar".

## 9. Criterios de aceptación
- [x] La API de Groq se llama con `fetch` incluyendo `Authorization: Bearer` y `Content-Type: application/json` en cada petición.
- [x] El historial completo de la conversación se envía en cada llamada.
- [x] La promesa se gestiona con `async/await` y se muestra un estado de carga mientras se espera.
- [x] Los errores de la API se capturan y se muestran como mensajes comprensibles, sin fallos silenciosos ni errores técnicos en pantalla. (Probados en vivo: clave incorrecta y sin conexión. Los casos 429 y 5xx están implementados pero no se han probado en vivo.)
- [x] `useState` gestiona los mensajes, el estado de carga y las métricas.
- [x] `useEffect` carga y sincroniza el historial desde `localStorage`.
- [x] Los tokens del objeto `usage` se acumulan y muestran correctamente en toda la sesión.
- [x] La conversación persiste tras una recarga y puede borrarse manualmente.
- [x] Al menos una métrica adicional además del conteo de tokens es visible en la interfaz.

## 10. Decisiones tomadas en la Fase 7
- Los tokens se suman en cada respuesta correcta; una petición fallida no suma nada.
- El tiempo de respuesta muestra el valor de la última respuesta, no un acumulado.
- El aviso de datos de consumo incompletos se activa con cualquier respuesta a la que le falte alguno de los cuatro campos (`prompt_tokens`, `completion_tokens`, `total_tokens`, `total_time`).

## 11. Decisiones tomadas en la Fase 8
- Se carga desde `localStorage` al montar y solo después se permite guardar, para no sobrescribir la conversación con una lista vacía.
- Si los datos guardados están corruptos o tienen un formato inesperado, la app arranca vacía sin romperse.
- Si falla el guardado (almacenamiento lleno o bloqueado), la app sigue funcionando y se muestra un aviso al usuario.
- Limitación conocida: si se recarga mientras se espera una respuesta, el mensaje del usuario queda guardado sin respuesta y sin botón de reintentar. Un envío posterior dejaría dos mensajes seguidos del usuario en el historial (no se ha probado cómo responde la API).

## 12. Revisión con la rúbrica
| Criterio | ¿Dónde se cumple? | ¿Cómo lo probé? |
|---|---|---|
| `fetch` con `Authorization: Bearer` y `Content-Type: application/json` | `components/chat/chat-app.tsx`, función `requestReply` (cabeceras explícitas, sin SDK) | Llamada de prueba en `scripts/test-groq.mjs` y envío desde la interfaz. Con la clave alterada devolvió 401 |
| Historial completo en cada llamada | `chat-app.tsx`, `handleSend` y `requestReply` | Prueba con nombre y color favorito: el modelo respondió correctamente |
| `async/await` y estado de carga | `requestReply`, `isLoading`, `thinking-indicator.tsx` | "Pensando…" visible, botón deshabilitado y doble envío bloqueado |
| Errores comprensibles | `requestReply` (`try/catch`, `messageForStatus`), `error-message.tsx` | Clave incorrecta y sin internet, con reintento correcto. 429 y 5xx sin probar en vivo |
| `useState` para mensajes, carga y métricas | `chat-app.tsx` | Comprobado en las pruebas de las Fases 5 a 7 |
| `useEffect` carga y sincroniza desde `localStorage` | `chat-app.tsx` (efecto de carga y efecto de guardado) | Recargas repetidas, borrado y datos corruptos simulados desde la consola |
| Tokens acumulados correctamente | `chat-app.tsx` (sumas con `prev + valor`), `usage-panel.tsx` | Tres preguntas con suma a mano frente al panel, y prueba de 5 mensajes: coincidió |
| La conversación persiste y se puede borrar | `chat-app.tsx` (`handleClear`), `chat-header.tsx` | Recarga, recargas seguidas y borrado con comprobación de `localStorage` |
| Al menos una métrica adicional | `usage-panel.tsx` (tiempo de respuesta, `usage.total_time`) | Cambia con cada respuesta y se conserva tras recargar |

Comprobación adicional: `npm run build` se ejecutó sin errores y la app funciona.

## 13. Prueba de los 5 mensajes
Se borró la conversación y se enviaron 5 mensajes cortos. Estos son los datos del objeto `usage` de cada respuesta:

| Turno | Tokens de prompt | Tokens de completado | Total del turno |
|---|---|---|---|
| 1 | 14 | 16 | 30 |
| 2 | 44 | 4 | 48 |
| 3 | 62 | 7 | 69 |
| 4 | 84 | 108 | 192 |
| 5 | 207 | 16 | 223 |

Acumulado mostrado por el panel tras los 5 turnos: 411 tokens de prompt, 151 de completado, 562 en total y 0,09 s de tiempo de respuesta. Coincide con la suma a mano de las columnas.

Conclusión observada: los tokens de prompt crecen en cada turno aunque los mensajes sean igual de cortos. Cada prompt equivale al total del turno anterior más el mensaje nuevo (que aporta unos 14-15 tokens), porque en cada petición se reenvía la conversación completa, incluidas las respuestas anteriores de la IA. El consumo de una conversación no es la suma de sus mensajes: se acelera.

## 14. Mejoras futuras y limitaciones
- Resumir los turnos antiguos o limitar el historial enviado, para frenar el crecimiento del consumo de tokens.
- Mover la llamada a un Route Handler de Next.js para que la clave no viaje al navegador (el prefijo `NEXT_PUBLIC_` la hace visible). Mejora opcional propuesta en el material de la profesora; no está en el enunciado.
- Probar en vivo los errores 429 y 5xx, que están implementados pero no se han provocado.
- Limitación conocida: si se recarga mientras se espera una respuesta, el mensaje del usuario queda guardado sin respuesta y sin botón de reintentar.
- El tiempo de respuesta mide el procesamiento en Groq (`usage.total_time`), no la latencia de red del navegador.

## 15. Decisiones tomadas en la Fase 10 (Markdown)
- Librería: `react-markdown` (única dependencia añadida). Sin `remark-gfm`: las tablas y el tachado no se renderizan.
- Solo se renderizan como Markdown las respuestas de la IA; los mensajes del usuario siguen como texto plano.
- Los estilos se aplican con la prop `components`, sin plugins de estilos.
- No se permite HTML crudo en las respuestas (no se usa `rehype-raw`).
- Los enlaces son clicables y se abren en pestaña nueva con `rel="noopener noreferrer"`.
- Las fórmulas (`$...$`) se muestran en crudo.
- El texto guardado en `localStorage` sigue siendo el Markdown original.