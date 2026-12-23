# Quiz Brains 🧠

**Quiz Brains** es una plataforma interactiva de evaluación y trivia potenciada por Inteligencia Artificial. Ha sido diseñada para ofrecer una experiencia en tiempo real, permitiendo a los profesores/host crear partidas, compartir acceso vía código QR/PIN y obtener métricas inmediatas del rendimiento de los jugadores.

## ✨ Características Principales

*   **Generación con IA**: Creación rápida y automática de preguntas y respuestas utilizando Inteligencia Artificial (Google Gemini API).
*   **Multijugador en Tiempo Real**: Juega en red local (localhost) o exponse públicamente a través de túneles (Cloudflare Tunnel) de manera fluida.
*   **Reportes PDF Profesionales**: Sistema de renderizado nativo integrado (Puppeteer/Chromium headless) que genera reportes de clase y reportes individuales detallados, súper ligeros y estructurados, para descargar con un solo clic.
*   **Diseño Gamificado & Responsive**: Interfaz moderna, animada e intuitiva construida con Tailwind CSS, Framer Motion y optimizada para dispositivos móviles de estudiantes.
*   **Música y Sonido**: Feedback auditivo, efectos de sonido y pistas de fondo para una experiencia inmersiva tipo *game show*.
*   **Gobernanza de Agentes de IA & AI Skills**: Protocolo de ingeniería secuencial atómico (1 Ticket = 1 Commit), roles especializados en `.agents/` y gestor declarativo de skills (`skills.json`).

## 🚀 Tecnologías

*   **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, Radix UI.
*   **Backend**: Node.js, Express, Socket.io, Puppeteer (para renderizado de PDF en servidor).
*   **Datos**: API Local (Express con persistencia rápida en `server/db.json`).
*   **Túnel**: Cloudflare Quick Tunnels (`trycloudflare.com`).

## 🛠️ Requisitos Previos

Asegúrate de tener instalado en tu sistema:
*   [Node.js](https://nodejs.org/) (versión 18 o superior recomendada).

## 🏃‍♂️ Instalación y Ejecución

Sigue estos pasos para levantar el proyecto localmente:

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/tech-renzoreyes/quiz-brains.git
   cd quiz-brains
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```
   *(Puppeteer se encargará de descargar la versión de Chromium necesaria para la generación de reportes).*

3. **(Opcional) Instalar AI Skills:**
   ```bash
   npm run skills:install
   ```

4. **Iniciar todo el sistema:**
   Solo necesitas ejecutar un comando. Este levantará el backend, el frontend (Vite) y generará el túnel de Cloudflare automáticamente:
   ```bash
   npm run dev
   ```

5. **¡Listo!** Revisa tu terminal. Verás un mensaje con un enlace verde (`https://...trycloudflare.com`) generado por el túnel para que puedas compartirlo públicamente, además de la ruta en localhost.

---

## 🧭 Metodología de Desarrollo y Gobernanza de Agentes

Este repositorio sigue el protocolo maestro de ingeniería para agentes de IA:
* 👉 **[`AGENTS.md`](./AGENTS.md)** — Protocolo maestro y reglas de oro.
* 👉 **[`.agents/USER_PREFERENCES.md`](./.agents/USER_PREFERENCES.md)** — Metodología de trabajo y reglas del usuario.
* 👉 **[`.agents/BACKLOG.md`](./.agents/BACKLOG.md)** — Tablero de tickets activos y pendientes.
* 👉 **[`.agents/EXPERIENCE_REGISTRY.md`](./.agents/EXPERIENCE_REGISTRY.md)** — Memoria técnica de 2 fases (Temporal vs Oficial).
* 👉 **[`.agents/ARCHITECTURAL_FOUNDATIONS.md`](./.agents/ARCHITECTURAL_FOUNDATIONS.md)** — Bitácora de retos de arquitectura y soluciones.

---

**Creado y rediseñado por Renzo Reyes.**
