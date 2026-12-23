# Experience Registry & Two-Tier Validation Protocol 🧠

Este documento es de **lectura obligatoria inmediata** para todo agente de IA que trabaje en este repositorio. Define las lecciones aprendidas de errores previos para evitar regresiones y establece el protocolo de dos fases (**TEMPORAL** vs. **OFICIAL**).

---

## 🧭 PROTOCOLO OBLIGATORIO: TEMPORAL vs. OFICIAL

```
[ Solución / Commit Atómico ] 
            │
            ▼
┌────────────────────────────────────────────────────────┐
│  1. REGISTRO TEMPORAL (EN VALIDACIÓN)                  │
│  • Respaldo de cambios realizados                      │
│  • NO es oficial hasta validación del usuario          │
└──────────────────────────┬─────────────────────────────┘
                           │
             ¿Usuario confirmó satisfacción?
             ├── NO (o cambió de tema) ──> [Permanece TEMPORAL + Preguntar en siguiente turno]
             └── SÍ (aceptación explícita) ──> [Promover a OFICIAL]
```

### Reglas de Operación:
1. **Registro en Fase Temporal:** Toda nueva solución, refactorización o corrección se registra primero en la sección `## ⏳ REGISTRO TEMPORAL (EN VALIDACIÓN)`.
2. **Prohibición de Promoción Automática:** Ninguna solución se considera `OFICIAL` si el usuario no ha expresado explícitamente su satisfacción o confirmación ("quedó bien", "correcto", "funciona perfecto").
3. **Manejo de Cambio de Tarea:** Si el usuario solicita otra tarea sin haber confirmado la anterior, la solución se mantiene en `TEMPORAL` y el agente **DEBE consultar amablemente** al usuario sobre el commit atómico previo antes de promoverlo.
4. **Actualización ante Cambios de Decisión:** Si más adelante una funcionalidad es modificada o revertida por petición del usuario, el historial se actualiza de inmediato con el comportamiento más reciente para mantener una memoria limpia y eficiente en tokens.

---

## 🚨 LECCIONES APRENDIDAS Y REGLAS DE ORO (INVARIANTS)

| Categoría | Regla Estricta | Error Previo / Antipatrón Evitado |
| :--- | :--- | :--- |
| **`[AI-TOOLING-ESCAPES]`** | **Nunca escapar backticks ni signos de dólar** dentro de `write_to_file` o `replace_file_content`. Las herramientas manejan el escape JSON de forma automática. | Insertar `\` literales que rompen la sintaxis de JavaScript / JSX. |
| **`[REPLACEMENT-BOUNDS]`** | **Doble verificación de límites de reemplazo.** Al reemplazar bloques de código en archivos con inputs o estructuras repetitivas, verificar con precisión el rango de líneas exacto. | Eliminar bloques de código adyacentes no deseados por ambigüedad de contexto. |
| **`[DATA-LOSS-PREVENTION]`** | **Persistencia obligatoria antes de reinicio.** Siempre respaldar en archivo `.json` (`server/db.json` / `backup.json`) los datos en memoria antes de reiniciar cualquier servidor de desarrollo. | Pérdida de partidas, quizzes o usuarios registrados durante recargas del servidor. |
| **`[AI-DIFFICULTY-ISOLATION]`** | **Aislamiento del selector de dificultad.** El nivel de dificultad debe residir únicamente en la sección de generación de IA (`ImportPanel.jsx`), no en la configuración general del quiz. | Duplicidad confusa de selectores de dificultad en el editor de cuestionarios. |
| **`[AUDIO-LIFECYCLE-CLEANUP]`** | **Limpieza estricta de timeouts y pausas de audio.** Al previsualizar música o desmontar componentes, limpiar `setTimeout` (`clearTimeout(previewTimeoutRef.current)`) y pausar el reproductor. | Pistas de música solapadas o reproduciéndose en segundo plano tras cambiar de pantalla. |
| **`[SOCKET-SYNC-PARITY]`** | **Sincronización atómica de estados de partida.** Mantener paridad exacta entre el estado en base de datos (`GameSession.status`) y los eventos de Socket emitidos a docentes y jugadores. | Jugadores atascados en el lobby o desfasados respecto al avance del host. |
| **`[REACT-HOOKS-INVARIANTS]`** | **Declaración incondicional de React Hooks.** Declarar `useState`, `useEffect`, `useRef`, `useMemo` siempre en la cima del componente antes de retornos condicionales (`if (loading) return ...`). | Violación de las reglas de hooks de React y errores de renderizado. |
| **`[ACCORDION-LAYOUT-DISTORTION]`** | **Evitar prop `layout` en acordeones que envuelven grids de tarjetas.** Animar acordeones exclusivamente con `<AnimatePresence>` (`height: 0` ➔ `height: "auto"`, curva cúbica `[0.23, 1, 0.32, 1]`) y `overflow-hidden`. | Distorsión / estiramiento ("efecto rayado") y parpadeos al abrir o cerrar desplegables. |
| **`[SUBCOMPONENT-SCOPE-HOISTING]`** | **Declarar funciones utilitarias en el ámbito del módulo (top-level).** Si un subcomponente definido en el mismo archivo (ej. `QuizCard`) usa helpers (`formatDate`, etc.), deben estar fuera del componente padre o pasarse por props. | `ReferenceError` en tiempo de ejecución que provoca pantalla en blanco en React. |
| **`[PORT-DETECTION-DUALSTACK]`** | **Detección exhaustiva de puertos en Windows (IPv4 + IPv6 + connect).** Probar conexión activa (`net.connect`) a `127.0.0.1`, `::1` y `localhost`, más `listen({ exclusive: true })` en `127.0.0.1`, `::1` y `0.0.0.0`. Vite debe usar `--strictPort` y Cloudflare apuntar a `127.0.0.1`. | Falsos positivos de puertos libres en Windows dual-stack, enrutando Cloudflare a otro proyecto local sin `allowedHosts`. |

## ⏳ REGISTRO TEMPORAL (EN VALIDACIÓN)

### [TEMP-2026-12-23-01] Archivos de Código bajo 400 Líneas sin Cambiar el Comportamiento
- **Archivos:** `src/pages/`, `src/components/quiz/`, `src/components/dashboard/`, `src/components/game/`, `src/lib/`, `server/`
- **Detalle:** Se partieron 8 archivos en módulos hermanos conservando sus exportaciones. Las pantallas de `HostGame.jsx` y `PlayerJoin.jsx` se extrajeron como funciones de render (`hostScreens.jsx`, `playerEntryScreens.jsx`, `playerRoundScreens.jsx`) y no como componentes: convertirlas en componentes las remonta en cada fase y repite sus animaciones de entrada.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-09-23-01] Detección Robusta de Puertos Dual-Stack y Enrutamiento Unívoco de Cloudflare
- **Archivos:** `dev.js`, `vite.config.js`
- **Detalle:** Se rediseñó `findOpenPort` para verificar disponibilidad en `127.0.0.1`, `::1` (IPv6), `0.0.0.0` y `localhost` mediante sondeo de conexión (`net.connect`) y enlace exclusivo (`listen({ exclusive: true })`). Se forzó a Vite a operar con `--strictPort` y `--host 0.0.0.0`, y a Cloudflare a enrutar inequívocamente a `http://127.0.0.1:${frontendPort}`, resolviendo el bloqueo por host no permitido (`Blocked request`) causado por colisión silenciosa con proyectos externos en Windows.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-08-21-06] Generador Inteligente de Examen General y Repaso (Zero AI Cost)
- **Archivos:** `src/lib/examGenerator.js`, `src/components/quiz/GeneralExamDialog.jsx`, `src/pages/Dashboard.jsx`
- **Detalle:** Se implementó el motor de compilación de exámenes generales a partir de quizzes y módulos anteriores sin consumo de IA. Incluye: algoritmo de cuota mínima garantizada por quiz seleccionado, análisis de historial de sesiones previas para priorizar preguntas con mayor tasa de error y mayor tiempo de demora/vacilación de los estudiantes, soporte de selección por módulo en 1 clic, opciones completas de configuración de partida (barajado de preguntas, barajado de respuestas, límite de tiempo, podio, música de fondo y volumen) y acciones directas de guardado en librería o lanzamiento en vivo.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-08-21-05] Registro y Visualización Automática de Marcas de Tiempo (created_at / updated_at)
- **Archivos:** `server/server.js`, `src/pages/Dashboard.jsx`, `src/pages/CreateQuiz.jsx`
- **Detalle:** Se implementó la asignación automática en backend de `created_at` y `updated_at` en creación y edición de quizzes y entidades, con retrocompatibilidad para quizzes anteriores, y visualización legible en las tarjetas de la librería y el editor de quizzes.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-08-21-04] Separación de Temas/Módulos y Animación Fluida de Acordeón en Librería
- **Archivos:** `src/pages/Dashboard.jsx`, `src/pages/CreateQuiz.jsx`, `src/components/quiz/MoveQuizDialog.jsx`
- **Detalle:** Se desacopló "Módulo" (unidad opcional) de "Tema o # de Tema" (campo explícito). Se eliminó la distorsión / congelamiento al colapsar o expandir las clases reemplazando `layout` por una transición fluida con `AnimatePresence` (`height: auto` a 280ms con curva cúbica suave).
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-08-21-03] Selección Múltiple y Reasignación en Lote de Quizzes a Clases/Módulos
- **Archivos:** `src/components/quiz/MoveQuizDialog.jsx`, `src/pages/Dashboard.jsx`, `src/pages/CreateQuiz.jsx`
- **Detalle:** Se implementó el modal de reubicación rápida de quizzes individuales y en lote (`MoveQuizDialog.jsx`), selección múltiple con checkboxes en las cards de la librería, barra de herramientas flotante animada inferior (`framer-motion`), y soporte completo para selección de clases "General" y personalizadas en `CreateQuiz.jsx`.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-08-21-02] Sistema Jerárquico de Clases/Módulos y Rediseño de Librería de Quizzes
- **Archivos:** `src/pages/Dashboard.jsx`, `src/pages/CreateQuiz.jsx`, `src/components/quiz/CategoryManagerDialog.jsx`, `src/api/apiClient.js`, `server/server.js`
- **Detalle:** Se implementó una jerarquía visual de 2 niveles (Clase/Curso ➔ Módulo/Tema), modal centralizado de gestión de categorías con emojis y paletas cromáticas, selectores inteligentes con creación rápida inline en el editor de quizzes, filtros y buscador reactivo en tiempo real con KPI strip en la librería.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-08-21-01] Consolidación y Adaptación de Starter Kit de Agentes y AI Skills
- **Archivos:** `skills.json`, `scripts/install-skills.js`, `package.json`, `.gitignore`, `AGENTS.md`, `README.md`, `.agents/`
- **Detalle:** Se integró el gestor declarativo de skills (`npm run skills:install`), sincronización a `.agents/skills/`, y se adaptaron los roles especializados (`mobile-ux-architect`, `mobile-qa-auditor`, `design-system-lead`, `audio-interaction-engineer`) al stack y flujos de Quiz Brains.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

### [TEMP-2026-08-19-01] Eliminación de Duplicidad en Selector de Dificultad
- **Archivos:** `src/pages/CreateQuiz.jsx`
- **Detalle:** Se retiró el selector redundante de dificultad de la configuración general del quiz (`showSettings`), manteniéndolo exclusivamente dentro de `ImportPanel.jsx` para la generación por IA y guardando el valor resultante en los settings del quiz.
- **Estado:** `EN VALIDACIÓN` *(Pendiente de confirmación del usuario)*.

---

## ✅ REGISTRO OFICIAL (SOLUCIONES APROBADAS)

### [OFICIAL-2026-08-18-01] Sistema de Reportes PDF Profesionales con Puppeteer
- **Archivos:** `server/server.js`, `src/lib/reports/gameReport.js`, `src/lib/reports/playerReport.js`, `src/lib/reports/utils.js`
- **Detalle:** Renderizado nativo de PDFs en servidor con Chromium headless, generando reportes de sesión de clase y reportes individuales descargables con métricas detalladas de aciertos y tiempos.
- **Estado:** `OFICIAL / VALIDADO`.

### [OFICIAL-2026-08-17-01] Integración de Generación por IA con Gemini API
- **Archivos:** `src/lib/geminiApi.js`, `src/components/quiz/ImportPanel.jsx`, `src/components/settings/AISettingsDialog.jsx`
- **Detalle:** Integración directa con Google Gemini API, selector de modelos, estimación en vivo de tokens y parsing multimodal de documentos PDF, Word, PowerPoint y texto.
- **Estado:** `OFICIAL / VALIDADO`.

### [OFICIAL-2026-08-16-01] Arquitectura Multijugador en Tiempo Real y Túnel Cloudflare
- **Archivos:** `dev.js`, `server/server.js`, `src/lib/socket.js`, `src/pages/HostGame.jsx`, `src/pages/PlayerJoin.jsx`
- **Detalle:** Infraestructura unificada con Express + Socket.io, generación de PIN/QR y túnel automático de Cloudflare (`trycloudflare.com`) para partidas remotas y locales.
- **Estado:** `OFICIAL / VALIDADO`.
