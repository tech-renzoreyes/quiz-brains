# 📘 Bitácora de Ingeniería, Retos Superados y Soluciones de Arquitectura 🧠

Este documento recopila detalladamente los problemas técnicos, desafíos de sincronización en tiempo real, integración de IA, renderizado de PDFs y las soluciones arquitectónicas implementadas en **Quiz Brains**.

---

## 📑 Tabla de Contenidos

1. [Reto 1: Sincronización Multijugador en Tiempo Real (WebSockets / Socket.io)](#reto-1-sincronización-multijugador-en-tiempo-real-websockets--socketio)
2. [Reto 2: Generación Inteligente de Preguntas con Gemini API y Fallback](#reto-2-generación-inteligente-de-preguntas-con-gemini-api-y-fallback)
3. [Reto 3: Renderizado de Reportes PDF en Servidor con Puppeteer Headless](#reto-3-renderizado-de-reportes-pdf-en-servidor-con-puppeteer-headless)
4. [Reto 4: Paisaje Sonoro Dinámico y Control de Memoria de Audio](#reto-4-paisaje-sonoro-dinámico-y-control-de-memoria-de-audio)
5. [Reto 5: Conectividad Externa para Jugadores mediante Túnel Cloudflare](#reto-5-conectividad-externa-para-jugadores-mediante-túnel-cloudflare)
6. [Reto 6: Persistencia y Resiliencia de Datos en Entorno Local (`db.json`)](#reto-6-persistencia-y-resiliencia-de-datos-en-entorno-local-dbjson)
7. [Reto 7: Gobernanza de Commits Atómicos y Calidad de Código](#reto-7-gobernanza-de-commits-atómicos-y-calidad-de-código)

---

## Reto 1: Sincronización Multijugador en Tiempo Real (WebSockets / Socket.io)

### 🛑 El Problema
En partidas con múltiples estudiantes respondiendo simultáneamente desde sus teléfonos móviles, era crítico que:
- La cuenta regresiva estuviera sincronizada al segundo entre la pantalla del profesor (`HostGame.jsx`) y los celulares de los alumnos (`PlayerJoin.jsx`).
- El cálculo de puntos premiara la velocidad de respuesta sin permitir respuestas tardías o dobles envíos.
- La transición de estados (Lobby ➔ Conteo ➔ Pregunta ➔ Resultados ➔ Leaderboard ➔ Podio) ocurriera sin latencia ni estados desincronizados.

### 🔍 Causa Raíz
Las consultas tradicionales por HTTP polling saturan el servidor y generan desfases de varios segundos entre los jugadores.

### 💡 Solución Arquitectónica
- **Servidor WebSocket con Socket.io:** `server/server.js` gestiona salas (`rooms`) aisladas por código de partida (`game_pin`).
- **Estados Centralizados en Servidor:** El servidor es la única fuente de verdad para el tiempo restante, la recepción de respuestas de cada jugador y el cálculo de puntajes.
- **Transición Controlada:** Al terminar el tiempo de la pregunta, el servidor calcula automáticamente la tabla de posiciones ponderando acierto y milisegundos de respuesta, transmitiendo el leaderboard actualizado a todos los clientes en 0ms.

---

## Reto 2: Generación Inteligente de Preguntas con Gemini API y Fallback

### 🛑 El Problema
Los docentes necesitan crear quizzes rápidamente a partir de materiales de clase (PDFs, presentaciones PPT, documentos Word o texto plano), eligiendo el nivel de dificultad y la cantidad de preguntas deseadas, sin agotar créditos de la plataforma cuando disponen de su propia API Key de Google AI Studio.

### 🔍 Causa Raíz
Depender exclusivamente de una API centralizada encarece el consumo de tokens y limita la personalización de modelos avanzados (`gemini-3.1-flash-lite`, `gemini-1.5-pro`, etc.).

### 💡 Solución Arquitectónica
- **Capa de Abstracción Dual (`src/lib/geminiApi.js`):**
  1. **Modo Custom API:** Si el docente configura su propia API Key en [`AISettingsDialog.jsx`](file:///C:/Source/quiz-brains/src/components/settings/AISettingsDialog.jsx), la petición se dirige directamente a la API de Google Gemini con el modelo elegido.
  2. **Modo Plataforma Base44:** Si no hay clave propia, el sistema realiza la invocación a través del SDK de Base44 (`base44.integrations.Core.InvokeLLM`).
- **Estimación en Vivo de Tokens:** El panel calcula en tiempo real los tokens de entrada y salida aproximados según los documentos adjuntos y el número de preguntas solicitadas.
- **Parsing y Esquema Estructurado:** Generación con `response_json_schema` garantizando 4 opciones por pregunta y 1 respuesta correcta.

---

## Reto 3: Renderizado de Reportes PDF en Servidor con Puppeteer Headless

### 🛑 El Problema
Al finalizar una sesión de juego, los docentes requieren descargar reportes formales en PDF tanto a nivel grupal (resumen de la clase) como individual (desempeño de cada estudiante), pero las librerías cliente tradicionales (`html2canvas` + `jspdf`) producían documentos pesados, borrosos o con cortes de página defectuosos.

### 🔍 Causa Raíz
La rasterización en el cliente depende de la resolución de pantalla del navegador del usuario y no maneja correctamente las reglas CSS de paginación `@media print`.

### 💡 Solución Arquitectónica
- **Motor Headless en Servidor (`server/server.js`):**
  - Se implementó un endpoint `/api/reports/pdf` que recibe la estructura HTML generada por [`gameReport.js`](file:///C:/Source/quiz-brains/src/lib/reports/gameReport.js) o [`playerReport.js`](file:///C:/Source/quiz-brains/src/lib/reports/playerReport.js).
  - Puppeteer levanta una instancia de Chromium optimizada que compila el PDF de forma vectorial con márgenes exactos, encabezados limpios, paginación inteligente y tipografía nítida en milisegundos.

---

## Reto 4: Paisaje Sonoro Dinámico y Control de Memoria de Audio

### 🛑 El Problema
Para emular la atmósfera inmersiva de un concurso de televisión (*game show*), la plataforma incluye pistas de música de fondo (`MUSIC_TRACKS`) y efectos sonoros para cuenta regresiva, respuestas correctas e incorrectas. Sin embargo, al probar pistas en el configurador o cambiar de vista, los audios se solapaban o continuaban reproduciéndose.

### 🔍 Causa Raíz
Falta de limpieza en los ciclos de vida de audio (`audio.pause()`) y timeouts huérfanos que no se cancelaban al cambiar de selector.

### 💡 Solución Arquitectónica
- **Manejo Centralizado de Pistas (`src/lib/gameUtils.js`):** Catálogo unificado de audios y utilidades de reproducción.
- **Limpieza de Timeouts:** Uso de `previewTimeoutRef` y `previewAudioRef` con cancelación síncrona `clearTimeout` y `audio.pause()` previo a cualquier nueva reproducción.
- **Control de Volumen Global:** Sincronización del slider de volumen con el elemento de audio activo.

---

## Reto 5: Conectividad Externa para Jugadores mediante Túnel Cloudflare

### 🛑 El Problema
Cuando el docente ejecuta el sistema localmente en su computadora de clase, los teléfonos de los estudiantes a menudo no están en la misma subred o tienen restricciones de firewall para conectarse a una IP local `192.168.x.x`.

### 🔍 Causa Raíz
Dificultad de enrutamiento y puertos bloqueados en redes institucionales o conexiones móviles 4G/5G.

### 💡 Solución Arquitectónica
- **Integración de Cloudflare Tunnel (`dev.js`):**
  - Al ejecutar `npm run dev`, el script inicia automáticamente el backend, el frontend y un túnel seguro con `cloudflared`.
  - Proporciona una URL pública `https://...trycloudflare.com` que se codifica automáticamente en el código QR y enlace de acceso del PIN para que los alumnos ingresen al instante desde cualquier red.

---

## Reto 6: Persistencia y Resiliencia de Datos en Entorno Local (`db.json`)

### 🛑 El Problema
Durante el desarrollo o reinicios del servidor Node.js, las cuentas de docentes, quizzes creados e historial de partidas corrían el riesgo de perderse si residían únicamente en memoria.

### 🔍 Causa Raíz
Almacenamiento volátil en estructuras de datos de Node.js sin persistencia atómica a disco.

### 💡 Solución Arquitectónica
- **Almacenamiento JSON Atómico:** `server/db.json` actúa como base de datos local persistente, respaldando todas las operaciones CRUD de entidades (`Users`, `Quizzes`, `GameSessions`, `Settings`).
- **Respaldo Automático:** Se mantiene copia en `backup.json` y sincronización inmediata tras cada mutación de datos.

---

## Reto 7: Gobernanza de Commits Atómicos y Calidad de Código

### 🛑 El Problema
Commits genéricos que mezclaban refactorizaciones visuales con modificaciones del motor de juego, dificultando el rastreo de regresiones.

### 💡 Solución Arquitectónica
- **Adopción de Conventional Commits:**
  - `feat(modulo): ...` para nuevas funcionalidades.
  - `fix(modulo): ...` para correcciones de bugs.
  - `style(modulo): ...` para ajustes de interfaz o diseño.
  - `refactor(modulo): ...` para reestructuración de código sin cambio de comportamiento.
  - `docs(modulo): ...` para documentación técnica.
  - `chore(modulo): ...` para tooling y dependencias.
- **Validación de Compilación:** Todo incremento debe validar `npm run build` con código de salida 0.
