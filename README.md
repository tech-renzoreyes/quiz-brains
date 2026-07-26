# Quiz Brains 🧠

**Quiz Brains** es una plataforma interactiva de evaluación y trivia potenciada por Inteligencia Artificial. Ha sido diseñada para ofrecer una experiencia en tiempo real, permitiendo a los profesores/host crear partidas, compartir acceso vía código QR/PIN y obtener métricas inmediatas del rendimiento de los jugadores.

## ✨ Características Principales

*   **Generación con IA**: Creación rápida y automática de preguntas y respuestas utilizando Inteligencia Artificial.
*   **Multijugador en Tiempo Real**: Juega en red local (localhost) o exponse públicamente a través de túneles (como Cloudflare) de manera fluida.
*   **Reportes PDF Profesionales**: Sistema de renderizado nativo integrado (Puppeteer/Chromium headless) que genera reportes de clase y reportes individuales detallados, súper ligeros y estructurados, para descargar con un solo clic.
*   **Diseño Premium**: Interfaz moderna, animada e intuitiva construida con Tailwind CSS y Framer Motion.
*   **Música y Sonido**: Feedback auditivo y pistas de fondo para una experiencia inmersiva tipo *game show*.

## 🚀 Tecnologías

*   **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide React.
*   **Backend**: Node.js, Express, Puppeteer (para renderizado de PDF en servidor).
*   **Datos**: API Local (Express con persistencia rápida).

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

3. **Iniciar todo el sistema:**
   Solo necesitas ejecutar un comando. Este levantará el backend, el frontend (Vite) y generará el túnel de Cloudflare automáticamente:
   ```bash
   npm run dev
   ```

4. **¡Listo!** Revisa tu terminal. Verás un mensaje con un enlace verde (`https://...trycloudflare.com`) generado por el túnel para que puedas compartirlo públicamente, además de la ruta en localhost.

---

**Creado y rediseñado por Renzo Reyes.**
