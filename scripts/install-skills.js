import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const configFile = path.join(rootDir, 'skills.json');

console.log('🚀 Iniciando instalación de AI Skills para Antigravity / Quiz Brains...\n');

if (!fs.existsSync(configFile)) {
  console.error('❌ No se encontró el archivo "skills.json" en la raíz del proyecto.');
  process.exit(1);
}

const run = (cmd) => {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: rootDir });
};

try {
  const config = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
  const repositories = config.repositories || [];

  if (repositories.length === 0) {
    console.log('ℹ️ No hay repositorios de skills configurados en skills.json.');
    process.exit(0);
  }

  // 1. Instalar cada repositorio configurado
  repositories.forEach((repo, index) => {
    const total = repositories.length;
    const desc = repo.description ? ` (${repo.description})` : '';
    console.log(`\n📦 [${index + 1}/${total}] Instalando ${repo.source}${desc}...`);
    try {
      run(`npx skills add ${repo.source} -y`);
    } catch (e) {
      console.warn(`⚠️ Advertencia al instalar ${repo.source}:`, e.message);
    }
  });

  // 2. Sincronizar cualquier skill en .gemini/ o .claude/ hacia .agents/skills/
  const candidateDirs = [
    path.join(rootDir, '.gemini', 'skills'),
    path.join(rootDir, '.claude', 'skills'),
  ];
  const agentSkillsDir = path.join(rootDir, '.agents', 'skills');

  for (const skillSrcDir of candidateDirs) {
    if (fs.existsSync(skillSrcDir)) {
      if (!fs.existsSync(agentSkillsDir)) {
        fs.mkdirSync(agentSkillsDir, { recursive: true });
      }
      const skills = fs.readdirSync(skillSrcDir, { withFileTypes: true });
      for (const entry of skills) {
        if (entry.isDirectory()) {
          const src = path.join(skillSrcDir, entry.name);
          const dest = path.join(agentSkillsDir, entry.name);
          if (!fs.existsSync(dest)) {
            console.log(`\n🔄 Sincronizando skill ${entry.name} a .agents/skills/${entry.name}...`);
            fs.cpSync(src, dest, { recursive: true, force: true });
          }
        }
      }
    }
  }

  console.log('\n✅ ¡Proceso de instalación de AI Skills finalizado con éxito!');
} catch (error) {
  console.error('\n❌ Error durante la instalación de skills:', error.message);
  process.exit(1);
}
