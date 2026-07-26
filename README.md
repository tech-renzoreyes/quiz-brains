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

3. **Iniciar el Servidor Backend:**
   Abre una terminal nueva y ejecuta:
   ```bash
   npm run server
   ```
   *El servidor se iniciará por defecto en el puerto 3001 (o el configurado).*

4. **Iniciar el Entorno de Desarrollo (Frontend):**
   En otra ventana de la terminal, en la raíz del proyecto, ejecuta:
   ```bash
   npm run dev
   ```

5. **¡Listo!** Abre tu navegador en la ruta local que indique Vite (por ejemplo: `http://localhost:5173`).

---

**Creado y rediseñado por Renzo Reyes.**
