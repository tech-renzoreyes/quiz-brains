import { spawn } from 'child_process';
import net from 'net';

async function findOpenPort(startPort) {
  let port = startPort;
  while (true) {
    const isAvailable = await new Promise((resolve) => {
      const server = net.createServer();
      server.listen(port, () => {
        server.once('close', () => resolve(true));
        server.close();
      });
      server.on('error', () => resolve(false));
    });
    if (isAvailable) return port;
    port++;
  }
}

async function start() {
  // Encontrar puertos dinámicos disponibles
  const backendPort = await findOpenPort(3001);
  const frontendPort = await findOpenPort(5173);

  console.log(`\n======================================================`);
  console.log(`🚀 INICIANDO ENTORNO DINÁMICO (TODO EN UNO)`);
  console.log(`======================================================`);
  console.log(`🔌 Backend asignado al puerto : ${backendPort}`);
  console.log(`🌐 Frontend asignado al puerto: ${frontendPort}`);
  console.log(`☁️  Iniciando túnel de Cloudflare... (espera unos segundos)`);
  console.log(`======================================================\n`);

  // Ejecutar el backend (Node)
  const backend = spawn('node', ['server/server.js'], {
    env: { ...process.env, PORT: backendPort },
    stdio: 'inherit',
    shell: true
  });

  // Ejecutar el frontend (Vite)
  const frontend = spawn('npx', ['vite', '--host', '--port', frontendPort.toString()], {
    env: { ...process.env, BACKEND_PORT: backendPort },
    stdio: 'inherit',
    shell: true
  });

  // Ejecutar Cloudflared
  const cloudflare = spawn('npx', ['cloudflared', 'tunnel', '--url', `http://localhost:${frontendPort}`], {
    shell: true
  });

  cloudflare.stderr.on('data', (data) => {
    const output = data.toString();
    // Cloudflared muestra el link público en stderr
    const match = output.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
    if (match) {
      console.log(`\n======================================================`);
      console.log(`✅ ¡TÚNEL LISTO! Entra al sistema usando este enlace:`);
      console.log(`👉 \x1b[32m\x1b[1m${match[0]}\x1b[0m 👈`);
      console.log(`======================================================\n`);
    }
  });

  // Cerrar procesos hijos si se cierra este script
  const killProc = (child) => {
    if (!child || !child.pid) return;
    if (process.platform === 'win32') {
      try {
        spawn('taskkill', ['/pid', child.pid.toString(), '/T', '/F']);
      } catch (e) {}
    } else {
      try {
        child.kill('SIGTERM');
      } catch (e) {}
    }
  };

  const cleanup = () => {
    killProc(backend);
    killProc(frontend);
    killProc(cloudflare);
    setTimeout(() => process.exit(), 300);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('exit', cleanup);
}

start();
