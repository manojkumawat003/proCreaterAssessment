const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3001;
const SECRET_KEY = 'your_super_secret_key';
const DB_FILE = path.join(__dirname, 'db.json');

// --- Middleware ---
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- DB Helpers ---
let dbMemory = { users: [], services: [], bookings: [] };

try {
  // Use require for the initial state to ensure it's bundled by Netlify/esbuild
  dbMemory = require('./db.json');
  console.log('DB initialized from bundled json');
} catch (e) {
  console.error('DB init failed, using empty state:', e.message);
}

const readDB = () => dbMemory;

const writeDB = (data) => {
  dbMemory = data;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    // Silently handle read-only filesystem (common in serverless)
    console.warn('Disk write failed (expected in serverless):', e.message);
  }
};

// --- Auth Middleware ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- Endpoints ---

// Auth
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password, role } = req.body;
  const db = readDB();
  if (db.users.find(u => u.email === email)) return res.status(400).json({ message: 'User already exists' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now().toString(), name, email, password: hashedPassword, role: role || 'user' };
  db.users.push(newUser);
  writeDB(db);

  const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, SECRET_KEY);
  res.json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET_KEY);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// Services
app.get('/api/services', (req, res) => res.json(readDB().services));

app.post('/api/services', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const db = readDB();
  const newService = { id: Date.now().toString(), ...req.body };
  db.services.push(newService);
  writeDB(db);
  res.json(newService);
});

app.patch('/api/services/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const db = readDB();
  const index = db.services.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Service not found' });
  db.services[index] = { ...db.services[index], ...req.body };
  writeDB(db);
  res.json(db.services[index]);
});

app.delete('/api/services/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const db = readDB();
  db.services = db.services.filter(s => s.id !== req.params.id);
  writeDB(db);
  res.sendStatus(204);
});

// Bookings
app.get('/api/bookings', authenticateToken, (req, res) => {
  const db = readDB();
  const bookings = db.bookings.map(b => {
    const user = db.users.find(u => u.id === b.userId);
    return { ...b, userName: user ? user.name : 'Unknown User' };
  });
  if (req.user.role === 'admin') return res.json(bookings);
  res.json(bookings.filter(b => b.userId === req.user.id));
});

app.post('/api/bookings', authenticateToken, (req, res) => {
  const { serviceId, date, time } = req.body;
  const db = readDB();
  const service = db.services.find(s => s.id === serviceId);
  if (!service) return res.status(404).json({ message: 'Service not found' });
  const user = db.users.find(u => u.id === req.user.id);
  const newBooking = { id: Date.now().toString(), userId: req.user.id, userName: user ? user.name : 'Unknown', serviceId, serviceName: service.name, date, time, status: 'pending' };
  db.bookings.push(newBooking);
  writeDB(db);
  res.json(newBooking);
});

app.patch('/api/bookings/:id', authenticateToken, (req, res) => {
  const db = readDB();
  const index = db.bookings.findIndex(b => b.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Booking not found' });
  const booking = db.bookings[index];
  if (req.user.role !== 'admin' && booking.userId !== req.user.id) return res.sendStatus(403);
  db.bookings[index] = { ...booking, ...req.body };
  writeDB(db);
  res.json(db.bookings[index]);
});

// --- Server Start ---
module.exports = app;
