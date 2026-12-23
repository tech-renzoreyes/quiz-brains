# 👤 Guía de Preferencias y Metodología del Usuario (User Preferences)

Este documento registra los principios de trabajo, estilo de desarrollo y metodología de ingeniería preferidos por el usuario para **Quiz Brains** y futuras interacciones de agentes de IA.

---

## 🎯 Principios de Metodología de Trabajo

### 1. Enfoque Secuencial Estricto («Cero mezclas de papas con camotes»)
* **Un solo ticket a la vez:** Nunca mezclar refactorizaciones visuales con cambios de lógica de juego en tiempo real, integración de IA o generación de reportes.
* Cada tarea debe iniciar, desarrollarse, probarse, commitearse y cerrarse antes de pasar a la siguiente.

### 2. Ciclo Atómico: 1 Ticket ➔ 1 Commit en Git
* Cada requerimiento nace en [`.agents/BACKLOG.md`](./BACKLOG.md) con sus criterios de aceptación.
* Se implementa de forma aislada.
* Se valida y se sella en Git con un Conventional Commit atómico descriptivo (`feat(...)`, `fix(...)`, `style(...)`, `refactor(...)`).
* Se marca como completado en una sola línea compacta en el Backlog.

### 3. Registro Proactivo y Autónomo de Memoria Técnica
* El agente de IA debe registrar proactivamente errores solucionados, causas raíz y reglas de oro en [`.agents/EXPERIENCE_REGISTRY.md`](./EXPERIENCE_REGISTRY.md) y retos estructurales en [`.agents/ARCHITECTURAL_FOUNDATIONS.md`](./ARCHITECTURAL_FOUNDATIONS.md).
* No interrumpir al usuario pidiendo permiso para documentar la ingeniería técnica; hacerlo de manera autónoma.

### 4. Cirugía y Eficiencia de Tokens
* Mantener los archivos de memoria ([`BACKLOG.md`](./BACKLOG.md), [`EXPERIENCE_REGISTRY.md`](./EXPERIENCE_REGISTRY.md)) ultracompactos, con índices claros y tablas de etiquetas (`[TAG]`) para que cualquier búsqueda futura sea quirúrgica y no consuma contexto innecesario.
* Los tickets completados antiguos se archivan en líneas simples de 1 renglón.

---

## 🎮 Preferencias de UI / UX y Gamificación en Quiz Brains

* **Experiencia de Juego en Vivo:**
  - El flujo de la partida (Lobby ➔ Conteo inicial ➔ Pregunta ➔ Respuestas ➔ Leaderboard ➔ Podio) debe ser dinámico, con transiciones suaves y feedback inmediato.
  - La vista del docente / proyector (`HostGame.jsx`) debe optimizarse para pantallas grandes con legibilidad a distancia.
  - La vista del jugador / estudiante (`PlayerJoin.jsx`) debe ser 100% responsiva y ergonómica en teléfonos móviles (botones táctiles grandes, colores vibrantes de opciones).
* **Módulo de Creación & IA:**
  - El selector de nivel de dificultad pertenece exclusivamente a la sección de generación con IA (`ImportPanel.jsx`).
  - Las preguntas generadas deben poblar limpiamente el editor sin sobrescribir preguntas manuales existentes no vacías.
* **Sonido y Control:**
  - Respetar siempre las preferencias de audio (volumen y silencio) configuradas por el usuario/docente.
  - Previsualizaciones de audio con limpieza estricta de timeouts para evitar reproducciones solapadas.
