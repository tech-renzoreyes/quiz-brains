# 📌 Project Backlog & Task Board 🧠

Este archivo es el tablero central de tareas y tickets del proyecto **Quiz Brains**. Sigue la regla estricta de **1 Ticket Activo a la vez** (`1 Ticket = 1 Commit Atómico`).

---

## 🚀 EN PROCESO (WIP)

*Ningún ticket en desarrollo activo actualmente.*

---

## 📋 PENDIENTES PRIORIZADOS (TODO)

### [TICKET-02] Optimización de Feedback Visual y Respuestas en Vista Jugador Móvil
- **Módulo:** Juego en Tiempo Real (`src/pages/PlayerJoin.jsx`, `src/components/game/AnswerBlock.jsx`)
- **Descripción:** Mejorar el feedback táctil (vibración háptica web si está disponible y animaciones de confirmación) al seleccionar una respuesta desde dispositivos móviles.
- **Criterios de Aceptación:**
  1. Confirmación visual instantánea al presionar la opción.
  2. Bloqueo inmediato contra doble tap para prevenir respuestas duplicadas.

---

### [TICKET-03] Previsualización y Edición Rápida de Preguntas Generadas por IA
- **Módulo:** Creador de Quizzes (`src/components/quiz/ImportPanel.jsx`, `src/pages/CreateQuiz.jsx`)
- **Descripción:** Permitir una revisión preliminar con selector de exclusión antes de insertar las preguntas generadas en el listado principal del editor.
- **Criterios de Aceptación:**
  1. Modal o acordión de previsualización tras la respuesta de Gemini.
  2. Opción de seleccionar cuáles preguntas incorporar al quiz.

---

## ✅ COMPLETADOS RECIENTES (DONE)

- [x] **[TICKET-10]** Archivos de código bajo 400 líneas sin cambiar el comportamiento: 8 archivos partidos en módulos hermanos (`GeneralExamDialog`, `Dashboard`, `PlayerJoin`, `CreateQuiz`, `HostGame`, `CategoryManagerDialog`, `examGenerator`, `server.js`), con sus exportaciones intactas.
- [x] **[TICKET-09]** Unificación de ramas en `main`: fusión de `feat/player-view-leaderboard` y retiro de `feat/server-side-game-loop` y `feature/custom-backend`, ya contenidas en `main`.
- [x] **[TICKET-08]** Compuertas en verde: anotaciones JSDoc faltantes en componentes base y utilidades (106 errores de `npm run typecheck`), declaración de `module` para `canvas-confetti` y retiro de un import sin usar (`ImportPanel.jsx`). El bundle compilado es idéntico.
- [x] **[TICKET-07]** Generador Inteligente de Examen General / Repaso (Zero AI Cost): Motor analítico (`examGenerator.js`) y modal interactivo (`GeneralExamDialog.jsx`) para compilar exámenes de quizes anteriores con selección por módulo en 1 clic, cuota mínima garantizada por quiz, priorización por tasa de error histórico y tiempo de demora de los alumnos, opciones completas de configuración de juego y guardado/lanzamiento directo.
- [x] **[TICKET-06]** Desplegables / Acordeones Independientes por Módulo en Librería: Cada módulo cuenta ahora con su propio encabezado colapsable animado con `<AnimatePresence>` (`Dashboard.jsx`), permitiendo colapsar o expandir módulos individuales dentro de cada clase.
- [x] **[TICKET-05]** Marcas de Tiempo Automáticas (created_at / updated_at): Persistencia y asignación automática en servidor (`server.js`), retrocompatibilidad con quizzes existentes, visualización sutil de fecha de creación y última modificación en `Dashboard.jsx` (`QuizCard`) y en `CreateQuiz.jsx`.
- [x] **[TICKET-04]** Desacoplamiento de Temas/Módulos y Corrección de Animación de Acordeón: Separación de campos para Clase, Módulo (opcional) y Tema (# de Tema), eliminación de distorsión `scale()` en desplegables de `Dashboard.jsx` adoptando transición suave `AnimatePresence` (`height: auto` a 280ms con curva cúbica suave), y badges temáticos en `QuizCard`.
- [x] **[TICKET-03]** Selección Múltiple y Reasignación Rápida en Lote de Quizzes: Modal de reasignación (`MoveQuizDialog.jsx`), barra flotante de acciones por lote con contador tabular en `Dashboard.jsx`, botón de mover en 1 clic en `QuizCard`, y desbloqueo total de selección de clase general/personalizada en `CreateQuiz.jsx`.
- [x] **[TICKET-02]** Sistema Jerárquico de Clases/Módulos y Rediseño de la Librería de Quizzes: Gestor de Categorías (`CategoryManagerDialog.jsx`), selectores inteligentes en `CreateQuiz.jsx`, vista jerárquica con filtros, buscador en tiempo real y KPI strip en `Dashboard.jsx`, y persistencia protegida en `server.js` / `apiClient.js`.
- [x] **[TICKET-01]** Consolidación y unificación del Starter Kit de Agentes (`AGENTS.md`, `.agents/`), gestor declarativo de skills (`skills.json`, `scripts/install-skills.js`, `npm run skills:install`), roles especializados de diseño, mobile UX y auditoría QA adaptados a Quiz Brains.
- [x] **[FIX-01]** Corrección de duplicidad de dificultad: Eliminado selector redundante de la configuración general del quiz (`CreateQuiz.jsx`) y centralizado exclusivamente en el módulo de generación con IA (`ImportPanel.jsx`).
- [x] **[HITO-01]** Sistema de reportes PDF profesionales con Puppeteer/Chromium headless en servidor y descarga en 1 clic (`server/server.js`, `src/lib/reports/`).
- [x] **[HITO-02]** Integración de IA generativa (Google Gemini API con clave propia del docente y selector de modelos) con estimación de tokens (`src/lib/geminiApi.js`, `src/components/settings/AISettingsDialog.jsx`).
- [x] **[HITO-03]** Multijugador en tiempo real con WebSockets / Socket.io, soporte de túnel Cloudflare para acceso público de alumnos y código QR / PIN (`dev.js`, `server/server.js`, `src/lib/socket.js`).
- [x] **[HITO-04]** Paisaje sonoro interactivo con selector de música de fondo (`MUSIC_TRACKS`), efectos de sonido para aciertos/errores y control de volumen (`src/lib/gameUtils.js`).
