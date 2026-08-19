# 📌 Project Backlog & Task Board 🧠

Este archivo es el tablero central de tareas y tickets del proyecto **Quiz Brains**. Sigue la regla estricta de **1 Ticket Activo a la vez** (`1 Ticket = 1 Commit Atómico`).

---

## 🚀 EN PROCESO (WIP)

### [TICKET-01] Consolidación y Unificación del Módulo de Gobernanza y Agentes
- **Módulo:** Gobernanza & Documentación (`.agents/`, `AGENTS.md`)
- **Descripción:** Unificar y adaptar la arquitectura de agentes, roles de ingeniería especializados, bitácora de arquitectura y lecciones aprendidas específicamente para el sistema Quiz Brains.
- **Criterios de Aceptación:**
  1. Carpeta `.agents/` configurada con roles adaptados a Quiz Brains.
  2. `AGENTS.md` maestro unificado con contexto de Base44, Node/Express, WebSockets y lecciones aprendidas.
  3. Eliminación de carpetas y archivos duplicados residuales.
- **Estado Actual:** `EN IMPLEMENTACIÓN`.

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

- [x] **[FIX-01]** Corrección de duplicidad de dificultad: Eliminado selector redundante de la configuración general del quiz (`CreateQuiz.jsx`) y centralizado exclusivamente en el módulo de generación con IA (`ImportPanel.jsx`).
- [x] **[HITO-01]** Sistema de reportes PDF profesionales con Puppeteer/Chromium headless en servidor y descarga en 1 clic (`server/server.js`, `src/lib/reports/`).
- [x] **[HITO-02]** Integración dual de IA generativa (Gemini API con clave propia del docente o fallback de créditos Base44) con estimación de tokens (`src/lib/geminiApi.js`, `src/components/settings/AISettingsDialog.jsx`).
- [x] **[HITO-03]** Multijugador en tiempo real con WebSockets / Socket.io, soporte de túnel Cloudflare para acceso público de alumnos y código QR / PIN (`dev.js`, `server/server.js`, `src/lib/socket.js`).
- [x] **[HITO-04]** Paisaje sonoro interactivo con selector de música de fondo (`MUSIC_TRACKS`), efectos de sonido para aciertos/errores y control de volumen (`src/lib/gameUtils.js`).
