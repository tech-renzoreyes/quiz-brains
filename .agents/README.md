# Specialized Engineering Roles & Governance Index 🧠

Este directorio contiene las especificaciones de roles especializados, protocolos de gobernanza técnica, registro de experiencias y estándares de calidad para el ecosistema **Quiz Brains**.

## 📌 Master Protocols & Foundational Knowledge
- 👤 **[`USER_PREFERENCES.md`](./USER_PREFERENCES.md)** — **Guía de Preferencias del Usuario y Metodología:** Enfoque secuencial (1 Ticket = 1 Commit Atómico), cero mezclas.
- 📌 **[`BACKLOG.md`](./BACKLOG.md)** — **Tablero Central de Tareas:** Prioridades, alcance y criterios de aceptación.
- 🌟 **[`EXPERIENCE_REGISTRY.md`](./EXPERIENCE_REGISTRY.md)** — **Protocolo de Dos Fases (Temporal vs Oficial):** Registro de lecciones aprendidas de errores previos, reglas de oro e invariantes.
- 🏛️ **[`ARCHITECTURAL_FOUNDATIONS.md`](./ARCHITECTURAL_FOUNDATIONS.md)** — **Bitácora de Arquitectura:** Retos superados en tiempo real (Sockets), IA generativa (Gemini), PDFs (Puppeteer) y persistencia.
- 📦 `skills/` — Skills y herramientas de IA instaladas (ignorado en Git, administrado declarativamente por `skills.json` y `npm run skills:install`).

---

## 🏛️ Specialized Engineering Roles

| Carpeta / Archivo | Identificador de Rol | Dominio Técnico |
| :--- | :--- | :--- |
| [`game-engine-architect/`](./game-engine-architect/ROLE.md) | `realtime_game_engine_architect` | Ciclo de vida de partidas multijugador, WebSockets / Socket.io, cálculo de puntuaciones y sincronización Host-Player |
| [`ai-intelligence-lead/`](./ai-intelligence-lead/ROLE.md) | `ai_intelligence_integration_lead` | Integración con Google Gemini API, parsing de apuntes (.pdf/.pptx/.docx/.txt), prompts estructurados y tokens |
| [`design-system-lead/`](./design-system-lead/ROLE.md) | `gamified_design_system_lead` | Sistema de diseño gamificado, Framer Motion, Tailwind CSS, proporción tipográfica y consistencia de controles |
| [`mobile-ux-architect/`](./mobile-ux-architect/ROLE.md) | `mobile_ux_interaction_architect` | Ergonomía táctil para estudiantes, viewport locked `100dvh`, supresión de teclado virtual en modales y anti-zoom |
| [`mobile-qa-auditor/`](./mobile-qa-auditor/ROLE.md) | `mobile_qa_regression_auditor` | Auditoría adversarial, estrés de viewport móvil, sincronización de sockets, ciclo de vida de audio y React hooks |
| [`reports-pdf-specialist/`](./reports-pdf-specialist/ROLE.md) | `pdf_reports_engine_specialist` | Motor de generación de reportes PDF con Puppeteer headless, plantillas HTML/CSS de impresión y analítica |
| [`audio-interaction-engineer/`](./audio-interaction-engineer/ROLE.md) | `audio_soundscape_engineer` | Pistas de fondo (`MUSIC_TRACKS`), efectos de sonido de juego, osciladores Web Audio, volumen y gestión de memoria |
| [`release-git-custodian/`](./release-git-custodian/ROLE.md) | `git_release_governance_custodian` | Commits atómicos convencionales, higiene de Git, verificación de build y persistencia de datos (`db.json`) |
