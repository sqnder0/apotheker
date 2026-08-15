const path = require('path');
const express = require('express');
const cookieSession = require('cookie-session');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const {
  getSetting,
  setSetting,
  listProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'chemcatalog-dev-secret-verander-mij';

app.set('trust proxy', 1);
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  cookieSession({
    name: 'chemcatalog_sess',
    secret: SESSION_SECRET,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
);

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Te veel pogingen. Probeer het later opnieuw.' },
});

function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.status(401).json({ error: 'Niet ingelogd als beheerder' });
}

function validateProductInput(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const formula = typeof body.formula === 'string' ? body.formula.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!name || !formula || !phone || !description) return null;
  return { name, formula, phone, description };
}

// ---------- Publieke catalogus ----------

app.get('/api/products', (req, res) => {
  res.json({ products: listProducts() });
});

// ---------- Admin ----------

app.post('/api/admin/login', adminLoginLimiter, (req, res) => {
  const { password } = req.body || {};
  const hash = getSetting('admin_password_hash');
  if (typeof password === 'string' && hash && bcrypt.compareSync(password, hash)) {
    req.session.admin = true;
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Onjuist wachtwoord' });
});

app.get('/api/admin/session', (req, res) => {
  res.json({ admin: !!(req.session && req.session.admin) });
});

app.post('/api/admin/logout', (req, res) => {
  req.session = null;
  res.json({ ok: true });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const input = validateProductInput(req.body || {});
  if (!input) return res.status(400).json({ error: 'Alle velden zijn verplicht' });
  const product = addProduct(input);
  res.json({ ok: true, product });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Ongeldig id' });
  const input = validateProductInput(req.body || {});
  if (!input) return res.status(400).json({ error: 'Alle velden zijn verplicht' });
  const product = updateProduct(id, input);
  if (!product) return res.status(404).json({ error: 'Product niet gevonden' });
  res.json({ ok: true, product });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Ongeldig id' });
  deleteProduct(id);
  res.json({ ok: true });
});

app.post('/api/admin/password', requireAdmin, (req, res) => {
  const { newPassword } = req.body || {};
  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({ error: 'Wachtwoord moet minstens 6 tekens zijn' });
  }
  setSetting('admin_password_hash', bcrypt.hashSync(newPassword, 10));
  res.json({ ok: true });
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
  console.log(`Chemcatalog draait op poort ${PORT}`);
});
