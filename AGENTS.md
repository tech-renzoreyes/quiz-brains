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
3. [`.agents/design-system-lead/ROLE.md`](.agents/design-system-lead/ROLE.md) — Gamified game-show UI, Framer Motion animations, accessible color palettes & responsive mobile layout.
4. [`.agents/reports-pdf-specialist/ROLE.md`](.agents/reports-pdf-specialist/ROLE.md) — Headless Puppeteer server PDF generation, print media styles & analytical metrics.
5. [`.agents/audio-interaction-engineer/ROLE.md`](.agents/audio-interaction-engineer/ROLE.md) — Soundtrack curation (`MUSIC_TRACKS`), game sound effects, volume control & audio lifecycle cleanup.
6. [`.agents/release-git-custodian/ROLE.md`](.agents/release-git-custodian/ROLE.md) — Atomic Conventional Commits, `db.json` persistence & continuous build validation.

---

## Project Context

**Quiz Brains** is an interactive, real-time AI-powered trivia and evaluation platform (React + Vite + Tailwind CSS + Node.js/Express + Socket.io + Puppeteer + Base44 SDK). It enables teachers to generate questions from study notes via AI, host live multiplayer quiz sessions via QR/PIN with Cloudflare Tunnel, and export professional PDF analytical reports.

Treat it as user-owned production application code, keep changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup, environment variables, and run workflow.

## Base44 References

- CLI overview: https://docs.base44.com/developers/references/cli/get-started/overview.md
- Agent skills: https://docs.base44.com/developers/backend/overview/skills.md

If your agent supports Agent Skills, install or update Base44 skills before Base44-specific work:

```bash
npx skills add base44/skills
```

## Key Files & Directories

- `src/`: Frontend application source (React + Tailwind + Lucide).
- `src/pages/`: Core application views (`Dashboard.jsx`, `CreateQuiz.jsx`, `HostGame.jsx`, `PlayerJoin.jsx`, `Login.jsx`, `Register.jsx`).
- `src/components/quiz/`: Quiz editor components (`ImportPanel.jsx`, `QuestionEditor.jsx`).
- `src/components/game/`: Live game components (`AnswerBlock.jsx`, `CountdownTimer.jsx`, `Leaderboard.jsx`, `Podium.jsx`, `QRDisplay.jsx`, `StartCountdown.jsx`).
- `src/components/settings/`: AI configuration modal (`AISettingsDialog.jsx`).
- `src/lib/`: Core utilities (`geminiApi.js`, `gameUtils.js`, `socket.js`, `reports/gameReport.js`, `reports/playerReport.js`).
- `server/`: Backend server (`server.js`, `db.json`).
- `dev.js`: Integrated development runner (Backend + Vite Frontend + Cloudflare Tunnel).
- `vite.config.js`: Vite build configuration and Base44 Vite plugin setup.
- `.env.local`: Local-only environment values; never commit secrets.

## Working Notes

- Use `npm run dev` to start the unified environment (Node server + Vite + Cloudflare Tunnel).
- Use `base44 dev` when developing against the local Base44 backend.
- Prefer the existing Base44 CLI workflow over adding new npm scripts for Base44-specific tasks.
- Reuse the existing SDK client and Vite plugin patterns before adding new Base44 integration paths.
- Run `npm run build` to verify clean compilation before finishing code changes.

## AI Lessons Learned (Avoid Repeated Errors)
1. **Never Escape Backticks (`\``) or Dollar Signs (`\$`) inside `write_to_file` or `replace_file_content` unless literally intended:** The tool automatically handles JSON string escaping. Inserting extra backslashes introduces syntax errors into JavaScript/JSX code.
2. **Double check Replacement bounds:** When targeting multiple lines with similar content (such as repetitive options or inputs), always ensure the context window targets the exact intended block.
3. **Data Loss Prevention:** Always verify that in-memory database entities are backed up to a `.json` file (`server/db.json` / `backup.json`) before restarting any node server to avoid wiping out user data.
4. **AI Difficulty Isolation:** The difficulty level selector is exclusively part of `ImportPanel.jsx` for AI question generation and must never be duplicated in general quiz settings.
5. **Audio Lifecycle Cleanup:** Always clear preview timeouts (`clearTimeout(previewTimeoutRef.current)`) and pause active audio instances upon switching tracks or unmounting components to avoid phantom background audio.
