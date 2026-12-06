# J.A.R.V.I.S. · KratosLabs

Asistente personal de IA que vive en la nube: **Mistral Large** como cerebro, **Neon Postgres** como memoria y **Vercel** como hogar. Interfaz HUD futurista con núcleo "arc reactor" animado, voz y modo móvil.

## Características

- 🧠 **Mistral Large 4** vía **NVIDIA NIM** (`mistralai/mistral-large-4-1t-a52b`), o la API oficial de Mistral (`mistral-large-latest`), con respuestas en streaming.
- 📷 **Visión**: adjunta, pega (Ctrl+V) o arrastra hasta 4 imágenes por mensaje.
- 💻 **Instalable** como app de escritorio (PWA): botón "Instalar Jarvis en este PC" o el icono de instalar de la barra de direcciones.
- 🛠 **Agente con herramientas** (function calling, hasta 5 rondas por mensaje):
  - `get_datetime`: fecha y hora en cualquier zona horaria
  - `get_weather`: clima actual y pronóstico de 3 días (Open-Meteo, sin clave)
  - `calculate`: calculadora segura (sin `eval`)
  - `remember` / `forget` / `list_memories`: memoria a largo plazo
  - `web_search`: búsqueda en internet (Bing, DuckDuckGo, Google News y Wikipedia como respaldo; sin clave)
  - `fetch_url`: lee páginas web públicas
- 💾 **Neon**: conversaciones, mensajes y recuerdos persistentes. Las tablas se crean solas.
- 🎙 **Voz**: dictado por micrófono y respuestas habladas (Web Speech API; mejor en Chrome o Edge).
- 🔐 **Acceso protegido** con una clave (`JARVIS_ACCESS_KEY`) y cookie httpOnly.
- 📱 Diseño responsive con historial y panel de memoria.

## Puesta en marcha

### 1. Neon
1. Crea un proyecto en <https://console.neon.tech>.
2. Copia la cadena de conexión **pooled** (`...-pooler...`).
3. (Opcional) `DATABASE_URL=... npm run db:setup`. Si no, la app crea las tablas en la primera petición.

> También puedes añadir Neon desde Vercel: **Storage → Neon**, que crea `DATABASE_URL` automáticamente.

### 2. Modelo
- **NVIDIA NIM** (recomendado): crea una API key en <https://build.nvidia.com> y ponla en `NVIDIA_API_KEY`.
- **Mistral**: crea una API key en <https://console.mistral.ai/api-keys> y ponla en `MISTRAL_API_KEY`.

Si existen ambas, se usa NVIDIA.

### 3. Local
```bash
cp .env.example .env.local   # rellena las variables
npm install
npm run dev                  # http://localhost:3000
```

### 4. Vercel
1. Importa este repositorio en <https://vercel.com/new>.
2. Añade las variables de entorno:

| Variable | Obligatoria | Descripción |
|---|---|---|
| `NVIDIA_API_KEY` | ✅ (o Mistral) | API key de NVIDIA NIM |
| `NVIDIA_MODEL` | – | Por defecto `mistralai/mistral-large-4-1t-a52b` |
| `NVIDIA_REASONING_EFFORT` | – | `low`, `medium` (defecto) o `high` |
| `MISTRAL_API_KEY` | – | Alternativa: API key de Mistral |
| `DATABASE_URL` | ✅ | Cadena de conexión de Neon |
| `JARVIS_ACCESS_KEY` | ✅ en producción | Contraseña para entrar. **Sin ella la app queda abierta a cualquiera.** |
| `MISTRAL_MODEL` | – | Por defecto `mistral-large-latest` |
| `JARVIS_USER_NAME` | – | Cómo te llama Jarvis (por defecto "señor") |
| `JARVIS_TIMEZONE` | – | Zona IANA, p.ej. `Europe/Madrid` o `America/Mexico_City` |

3. Deploy. 🚀
4. Diagnóstico: abre `/api/health?key=TU_JARVIS_ACCESS_KEY&ping=1&tools=1&vision=1` para comprobar modelo, base de datos, herramientas y visión.

## Estructura

```
app/
  page.tsx                  → interfaz principal
  login/page.tsx            → pantalla de acceso
  api/chat/route.ts         → bucle del agente + streaming NDJSON
  api/conversations/...     → historial
  api/memories/route.ts     → memoria a largo plazo
  api/login/route.ts        → login / logout
components/                 → Jarvis (chat), Orb (núcleo animado), Markdown
lib/
  mistral.ts                → cliente de Mistral con streaming y tool calls
  tools.ts                  → herramientas del agente
  persona.ts                → personalidad / system prompt
  db.ts                     → cliente Neon y auto-migración
middleware.ts               → protección por clave
sql/schema.sql              → esquema de la base de datos
```

## Añadir nuevas herramientas

1. Declara la herramienta en `toolDefinitions` (`lib/tools.ts`).
2. Implementa su lógica en el `switch` de `runTool`.
3. (Opcional) Añade una etiqueta en `TOOL_LABELS` para el indicador de la interfaz.
