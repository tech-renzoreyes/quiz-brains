import { spawn, spawnSync } from 'child_process';
import net from 'net';

function checkCanConnect(port, host) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(200);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

function checkCanListen(port, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close(() => resolve(true));
    });
    try {
      server.listen({ port, host, exclusive: true });
    } catch {
      resolve(false);
    }
  });
}

async function isPortFree(port) {
  // 1. Probar si algún proceso activo ya responde en localhost/IPv4/IPv6
  for (const host of ['127.0.0.1', '::1', 'localhost']) {
    const connected = await checkCanConnect(port, host);
    if (connected) return false;
  }
  // 2. Probar si podemos vincular un servidor de forma exclusiva en todas las interfaces
  for (const host of ['127.0.0.1', '::1', '0.0.0.0']) {
    const canListen = await checkCanListen(port, host);
    if (!canListen) return false;
  }
  return true;
}

async function findOpenPort(startPort) {
  let port = startPort;
  while (!(await isPortFree(port))) {
    console.log(`⚠️  Puerto ${port} ocupado, saltando al puerto ${port + 1}...`);
    port++;
  }
  return port;
}

async function start() {
  // Encontrar puertos dinámicos disponibles de forma exhaustiva (IPv4 + IPv6)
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
    env: { ...process.env, PORT: backendPort.toString() },
    stdio: 'inherit',
    shell: true
  });

  // Ejecutar el frontend (Vite) con --strictPort para evitar desincronización con Cloudflare
  const frontend = spawn('npx', ['vite', '--host', '0.0.0.0', '--port', frontendPort.toString(), '--strictPort'], {
    env: { ...process.env, BACKEND_PORT: backendPort.toString() },
    stdio: 'inherit',
    shell: true
  });

  // Ejecutar Cloudflared apuntando explícitamente a 127.0.0.1 (evita ambigüedades de DNS de localhost en Windows)
  const cloudflare = spawn('npx', ['cloudflared', 'tunnel', '--url', `http://127.0.0.1:${frontendPort}`], {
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

  // Cerrar procesos hijos de forma síncrona si se cierra este script
  const killProc = (child) => {
    if (!child || !child.pid) return;
    if (process.platform === 'win32') {
      try {
        spawnSync('taskkill', ['/pid', child.pid.toString(), '/T', '/F']);
      } catch (e) {}
    } else {
      try {
        child.kill('SIGTERM');
      } catch (e) {}
    }
  };

  let isCleaningUp = false;
  const cleanup = () => {
    if (isCleaningUp) return;
    isCleaningUp = true;
    killProc(backend);
    killProc(frontend);
    killProc(cloudflare);
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('exit', cleanup);
}

start();
