const express = require('express');
const http = require('http');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { startGameEngineLoop } = require('./gameEngineLoop');
const { registerPdfRoutes } = require('./pdfRoutes');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const server = http.createServer(app);
const DB_FILE = path.join(__dirname, 'db.json');
const ERROR_LOG = path.join(__dirname, 'error.log');
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_quiz_key_2026';

// ==========================================
// CENTRALIZED ERROR LOGGING
// ==========================================
function logSystemError(err, context = '') {
  const timestamp = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });
  const message = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : 'No stack trace';
  const logEntry = `[${timestamp}] [${context}]\nERROR: ${message}\nSTACK: ${stack}\n-----------------------------------\n`;
  
  try {
    fs.appendFileSync(ERROR_LOG, logEntry);
  } catch (e) {
    console.error("Failed to write to error.log", e);
  }
}

process.on('uncaughtException', (err) => {
  logSystemError(err, 'Backend Uncaught Exception');
});

process.on('unhandledRejection', (reason) => {
  logSystemError(reason, 'Backend Unhandled Rejection');
});

app.post('/api/log-error', (req, res) => {
  const { message, stack, source, line, column } = req.body;
  const timestamp = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });
  const logEntry = `[${timestamp}] [Frontend Error]\nERROR: ${message}\nFILE: ${source} (Line: ${line}, Col: ${column})\nSTACK: ${stack}\n-----------------------------------\n`;
  
  try {
    fs.appendFileSync(ERROR_LOG, logEntry);
  } catch (e) {}
  res.json({ success: true });
});

// Initialize in-memory store
let entities = {
  Quiz: {},
  Category: {},
  GameSession: {},
  User: {},
  Settings: {}
};

// Load from db.json if exists
if (fs.existsSync(DB_FILE)) {
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    entities = { ...entities, ...data };
    // Ensure all existing quizzes have created_at and updated_at
    if (entities.Quiz) {
      Object.values(entities.Quiz).forEach(q => {
        if (!q.created_at) {
          const parsedId = Number(q.id);
          q.created_at = !isNaN(parsedId) && parsedId > 1000000000 ? parsedId : Date.now();
        }
        if (!q.updated_at) {
          q.updated_at = q.created_at;
        }
      });
    }
    console.log('Database loaded from db.json');
  } catch (e) {
    console.error('Failed to load db.json', e);
  }
}

// Helper to save DB
function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(entities, null, 2));
}

// Assign legacy quizzes to admin
function assignLegacyQuizzes(user) {
  if (user.email === 'renzoreyes1107@gmail.com') {
    let changed = false;
    Object.values(entities.Quiz || {}).forEach(q => {
      if (!q.teacher_id) {
        q.teacher_id = user.id;
        changed = true;
      }
    });
    if (changed) saveDb();
  }
}

// ==========================================
// AUTHENTICATION
// ==========================================

app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const existingUser = Object.values(entities.User).find(u => u.email === email);
  if (existingUser) return res.status(400).json({ error: 'Email already registered' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const id = Date.now().toString();
  
  const user = { id, email, password: hashedPassword, name };
  entities.User[id] = user;
  
  assignLegacyQuizzes(user);
  saveDb();
  
  const token = jwt.sign({ id, email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id, email, name } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const user = Object.values(entities.User).find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

  assignLegacyQuizzes(user);
  
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

app.put('/api/auth/me', authenticateToken, async (req, res) => {
  const { name, avatar, default_music, password } = req.body;
  const user = entities.User[req.user.id];
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  if (name) user.name = name;
  if (avatar) user.avatar = avatar;
  if (default_music !== undefined) user.default_music = default_music;
  if (password) {
    user.password = await bcrypt.hash(password, 10);
  }
  
  saveDb();
  res.json({ id: user.id, email: user.email, name: user.name, avatar: user.avatar, default_music: user.default_music });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = entities.User[req.user.id];
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, email: user.email, name: user.name, avatar: user.avatar, default_music: user.default_music });
});

// Auth Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
}

// Protect Quiz and Category routes
app.use('/api/entity/Quiz', authenticateToken);
app.use('/api/entity/Category', authenticateToken);
app.use('/api/entity/Settings', authenticateToken);

// ==========================================
// ENTITY STORE
// ==========================================

app.get('/api/entity/:collection', (req, res) => {
  const { collection } = req.params;
  const items = Object.values(entities[collection] || {});
  
  // Basic filtering from query params
  const filters = { ...req.query };
  delete filters._cache;
  
  let filtered = items.filter(item => {
    for (let key in filters) {
      if (String(item[key]) !== String(filters[key])) return false;
    }
    return true;
  });

  // Enforce ownership for Quizzes and Categories
  if ((collection === 'Quiz' || collection === 'Category') && req.user) {
    filtered = filtered.filter(q => q.teacher_id === req.user.id);
  }

  res.json(filtered);
});

app.get('/api/entity/:collection/:id', (req, res) => {
  const { collection, id } = req.params;
  if (!entities[collection] || !entities[collection][id]) return res.status(404).json({ error: 'Not found' });
  res.json(entities[collection][id]);
});

app.post('/api/entity/:collection', (req, res) => {
  const { collection } = req.params;
  if (!entities[collection]) entities[collection] = {};
  
  const id = Date.now().toString();
  const now = Date.now();
  const record = { 
    ...req.body, 
    id,
    created_at: req.body.created_at || now,
    updated_at: now
  };
  
  // If Quiz or Category, attach the teacher's user ID so they own it
  if ((collection === 'Quiz' || collection === 'Category') && req.user) {
    record.teacher_id = req.user.id;
  }
  
  entities[collection][id] = record;
  saveDb();
  res.json(record);
});

app.put('/api/entity/:collection/:id', (req, res) => {
  const { collection, id } = req.params;
  if (!entities[collection]) entities[collection] = {};
  
  const now = Date.now();
  const existing = entities[collection][id] || {};
  const record = { 
    ...existing, 
    ...req.body, 
    id,
    created_at: existing.created_at || req.body.created_at || (Number(id) > 1000000000 ? Number(id) : now),
    updated_at: now
  };
  
  entities[collection][id] = record;
  saveDb();
  res.json(record);
});

app.delete('/api/entity/:collection/:id', (req, res) => {
  const { collection, id } = req.params;
  if (entities[collection] && entities[collection][id]) {
    delete entities[collection][id];
    saveDb();
  }
  res.json({ success: true });
});

// ==========================================
// LEGACY SESSION ENDPOINTS (For backward compatibility if needed)
// ==========================================
const games = entities.GameSession;

app.post('/api/session', (req, res) => {
  const pin = req.body.game_pin || Math.floor(100000 + Math.random() * 900000).toString();
  const newSession = { ...req.body, id: pin, game_pin: pin, players: [], status: 'lobby', created_at: Date.now() };
  
  // Try to parse auth token to attach teacher_id
  const authHeader = req.headers['authorization'];
  if (authHeader) {
    try {
      const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
      newSession.teacher_id = decoded.id;
    } catch (e) {}
  }
  
  games[pin] = newSession;
  saveDb();
  res.json(newSession);
});

app.get('/api/session', (req, res) => {
  const pin = req.query.game_pin;
  if (pin) return res.json(games[pin] ? [games[pin]] : []);
  
  // Filter by teacher_id if requested (for History tab)
  const teacherId = req.query.teacher_id;
  if (teacherId) {
    return res.json(Object.values(games).filter(g => g.teacher_id === teacherId));
  }
  
  res.json(Object.values(games));
});

app.get('/api/session/:id', (req, res) => {
  const session = games[req.params.id];
  if (!session) return res.status(404).json({ error: 'Not found' });
  res.json(session);
});

app.post('/api/session/:id', (req, res) => {
  const id = req.params.id;
  if (!games[id]) games[id] = { id };
  
  // Registrar phase_start_time si cambia de estado
  if (req.body.status && req.body.status !== games[id].status && !req.body.phase_start_time) {
    req.body.phase_start_time = Date.now();
  }
  
  games[id] = { ...games[id], ...req.body };
  saveDb();
  res.json(games[id]);
});

// ==========================================
// SERVER-SIDE GAME ENGINE LOOP (INFALIBLE)
// ==========================================
startGameEngineLoop({ games, saveDb });

// ==========================================
// PDF GENERATION ENDPOINT (Puppeteer)
// ==========================================
registerPdfRoutes({ app, logSystemError });

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`State sync server is running on port ${PORT}`);
});
