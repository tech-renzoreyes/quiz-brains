# AGENTS.md

## 🚨 MANDATORY INSTRUCTION FOR ALL AI AGENTS
Before writing, modifying, refactoring code, or proposing architecture in this repository, you **MUST** first read and strictly adhere to the engineering guidelines, UI/UX interaction standards, and QA invariants defined in:

👉 **[`.agents/USER_PREFERENCES.md`](.agents/USER_PREFERENCES.md)** — **Metodología y Preferencias del Usuario:** Trabajo secuencial (1 Ticket = 1 Commit), cero mezcla de temas.
👉 **[`.agents/BACKLOG.md`](.agents/BACKLOG.md)** — **Tablero de Tickets Activos y Pendientes:** Prioridades, alcance y criterios de aceptación.
👉 **[`.agents/EXPERIENCE_REGISTRY.md`](.agents/EXPERIENCE_REGISTRY.md)** — **Protocolo Obligatorio:** Registro de errores previos, reglas de oro y ciclo de validación de soluciones (**TEMPORAL** vs. **OFICIAL**).
👉 **[`.agents/ARCHITECTURAL_FOUNDATIONS.md`](.agents/ARCHITECTURAL_FOUNDATIONS.md)** — **Fundamentos de Arquitectura:** Retos técnicos superados, WebSockets en tiempo real, IA Gemini, Puppeteer PDF y persistencia.
👉 **[`.agents/README.md`](.agents/README.md)** and all specific role specifications within [`.agents/`](.agents/):
1. [`.agents/game-engine-architect/ROLE.md`](.agents/game-engine-architect/ROLE.md) — Realtime game sessions, Socket.io sync, speed scoring, leaderboard & podium lifecycle.
2. [`.agents/ai-intelligence-lead/ROLE.md`](.agents/ai-intelligence-lead/ROLE.md) — Google Gemini API integration, multimodal document parsing, token estimation & prompt schemas.
3. [`.agents/design-system-lead/ROLE.md`](.agents/design-system-lead/ROLE.md) — Gamified game-show UI, Framer Motion animations, accessible color palettes, metric uniformity & proportional typography.
4. [`.agents/mobile-ux-architect/ROLE.md`](.agents/mobile-ux-architect/ROLE.md) — Student mobile interaction ergonomics, viewport containment `100dvh`, virtual keyboard suppression & anti-zoom lock.
5. [`.agents/mobile-qa-auditor/ROLE.md`](.agents/mobile-qa-auditor/ROLE.md) — Adversarial mobile QA, socket desync prevention, audio lifecycle cleanup & React hooks invariants.
6. [`.agents/reports-pdf-specialist/ROLE.md`](.agents/reports-pdf-specialist/ROLE.md) — Headless Puppeteer server PDF generation, print media styles & analytical metrics.
7. [`.agents/audio-interaction-engineer/ROLE.md`](.agents/audio-interaction-engineer/ROLE.md) — Soundtrack curation (`MUSIC_TRACKS`), Web Audio oscillators, volume control & audio lifecycle cleanup.
8. [`.agents/release-git-custodian/ROLE.md`](.agents/release-git-custodian/ROLE.md) — Atomic Conventional Commits, `db.json` persistence & continuous build validation.

---

## Project Context

**Quiz Brains** is an interactive, real-time AI-powered trivia and evaluation platform (React + Vite + Tailwind CSS + Node.js/Express + Socket.io + Puppeteer + Google Gemini API). It enables teachers to generate questions from study notes via AI, host live multiplayer quiz sessions via QR/PIN with Cloudflare Tunnel, and export professional PDF analytical reports.

Treat it as user-owned production application code, keep changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup, environment variables, and run workflow.

## AI Skills Management

Skills are managed declaratively in [`skills.json`](skills.json) and installed via:

```bash
npm run skills:install
```

## Key Files & Directories

- `src/`: Frontend application source (React + Tailwind + Lucide).
- `src/pages/`: Core application views (`Dashboard.jsx`, `CreateQuiz.jsx`, `HostGame.jsx`, `PlayerJoin.jsx`, `Login.jsx`, `Register.jsx`).
- `src/components/quiz/`: Quiz editor components (`ImportPanel.jsx`, `QuestionEditor.jsx`).
- `src/components/quiz/exam/`: Steps and cards of the general exam dialog (`GeneralExamDialog.jsx`).
- `src/components/dashboard/`: Sections of the teacher library (`Dashboard.jsx`).
- `src/components/game/`: Live game components (`AnswerBlock.jsx`, `CountdownTimer.jsx`, `Leaderboard.jsx`, `Podium.jsx`, `QRDisplay.jsx`, `StartCountdown.jsx`).
- `src/components/settings/`: AI configuration modal (`AISettingsDialog.jsx`).
- `src/lib/`: Core utilities (`geminiApi.js`, `gameUtils.js`, `socket.js`, `reports/gameReport.js`, `reports/playerReport.js`).
- `src/api/`: REST API client communicating with backend (`apiClient.js`).
- `server/`: Backend server (`server.js`, `db.json`).
- `server/gameEngineLoop.js`, `server/pdfRoutes.js`: Live game loop and PDF endpoint, registered by `server.js`.
- `dev.js`: Integrated development runner (Backend + Vite Frontend + Cloudflare Tunnel).
- `skills.json`: Declarative AI skills repositories configuration.
- `scripts/install-skills.js`: Automated skill installation and synchronization script.
- `vite.config.js`: Vite build configuration and path aliases.
- `.env.local`: Local-only environment values; never commit secrets.

## Working Notes

- Use `npm run dev` to start the unified environment (Node server + Vite + Cloudflare Tunnel).
- Use `npm run skills:install` to install or sync configured AI skills.
- Run `npm run build` to verify clean compilation before finishing code changes.

## AI Lessons Learned (Avoid Repeated Errors)
1. **Never Escape Backticks (`\``) or Dollar Signs (`\$`) inside `write_to_file` or `replace_file_content` unless literally intended:** The tool automatically handles JSON string escaping. Inserting extra backslashes introduces syntax errors into JavaScript/JSX code.
2. **Double check Replacement bounds:** When targeting multiple lines with similar content (such as repetitive options or inputs), always ensure the context window targets the exact intended block.
3. **Data Loss Prevention:** Always verify that in-memory database entities are backed up to a `.json` file (`server/db.json` / `backup.json`) before restarting any node server to avoid wiping out user data.
4. **AI Difficulty Isolation:** The difficulty level selector is exclusively part of `ImportPanel.jsx` for AI question generation and must never be duplicated in general quiz settings.
5. **Audio Lifecycle Cleanup:** Always clear preview timeouts (`clearTimeout(previewTimeoutRef.current)`) and pause active audio instances upon switching tracks or unmounting components to avoid phantom background audio.
6. **Accordion Layout Distortion:** Never use Framer Motion's `layout` prop on accordion wrappers that collapse/expand around child card grids. Animate with `<AnimatePresence>` (`height: 0` ➔ `height: "auto"`) and `overflow-hidden` to prevent CSS `scale()` stretching, card distortion, and frame drops.
7. **Subcomponent Scope Hoisting:** Always declare helper and formatting functions (e.g. `formatDate`, `formatShortDate`) at top-level module scope or pass them as props to prevent runtime `ReferenceError` crashes when invoked by external subcomponents in the same file.
