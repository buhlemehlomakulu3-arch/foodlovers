// ─────────────────────────────────────────────────────────────
//  Food Lovers — Node.js + Firebase Backend
//  Run: node server.js   (or npm run dev for auto-reload)
// ─────────────────────────────────────────────────────────────
require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const admin    = require('firebase-admin');
const path     = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Firebase Admin Init ──────────────────────────────────────
admin.initializeApp({
  credential: admin.credential.cert({
    projectId:   process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey:  process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  }),
});

const db = admin.firestore();

// ── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ────────────────────────────────────────────────────────────
//  ORDERS
// ────────────────────────────────────────────────────────────

// POST /api/orders — place a new order
app.post('/api/orders', async (req, res) => {
  try {
    const { customer, items, total, paymentMethod } = req.body;

    if (!customer || !items?.length || !total) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const order = {
      customer,
      items,
      total,
      paymentMethod: paymentMethod || 'EFT',
      status: 'New',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const ref = await db.collection('orders').add(order);
    res.status(201).json({ id: ref.id, ...order });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// GET /api/orders — fetch all orders (admin)
app.get('/api/orders', async (req, res) => {
  try {
    const snap = await db.collection('orders').orderBy('createdAt', 'desc').get();
    const orders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(orders);
  } catch (err) {
    console.error('GET /api/orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// PATCH /api/orders/:id — update order status
app.patch('/api/orders/:id', async (req, res) => {
  try {
    const { status } = req.body;
    await db.collection('orders').doc(req.params.id).update({ status });
    res.json({ success: true });
  } catch (err) {
    console.error('PATCH /api/orders error:', err);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// DELETE /api/orders/:id
app.delete('/api/orders/:id', async (req, res) => {
  try {
    await db.collection('orders').doc(req.params.id).delete();
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/orders error:', err);
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

// DELETE /api/orders — clear all
app.delete('/api/orders', async (req, res) => {
  try {
    const snap = await db.collection('orders').get();
    const batch = db.batch();
    snap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/orders error:', err);
    res.status(500).json({ error: 'Failed to clear orders' });
  }
});

// ────────────────────────────────────────────────────────────
//  MENU
// ────────────────────────────────────────────────────────────

// GET /api/menu
app.get('/api/menu', async (req, res) => {
  try {
    const snap = await db.collection('menu').orderBy('createdAt', 'asc').get();
    const items = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

// POST /api/menu — add item
app.post('/api/menu', async (req, res) => {
  try {
    const { name, price, img } = req.body;
    if (!name || !price || !img) return res.status(400).json({ error: 'Missing fields' });
    const ref = await db.collection('menu').add({
      name, price: Number(price), img,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    res.status(201).json({ id: ref.id, name, price, img });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add menu item' });
  }
});

// PATCH /api/menu/:id — edit item
app.patch('/api/menu/:id', async (req, res) => {
  try {
    const { name, price, img } = req.body;
    const update = {};
    if (name  !== undefined) update.name  = name;
    if (price !== undefined) update.price = Number(price);
    if (img   !== undefined) update.img   = img;
    await db.collection('menu').doc(req.params.id).update(update);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// DELETE /api/menu/:id
app.delete('/api/menu/:id', async (req, res) => {
  try {
    await db.collection('menu').doc(req.params.id).delete();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// ────────────────────────────────────────────────────────────
//  SETTINGS  (contact info + bank details)
// ────────────────────────────────────────────────────────────

// GET /api/settings
app.get('/api/settings', async (req, res) => {
  try {
    const doc = await db.collection('settings').doc('main').get();
    res.json(doc.exists ? doc.data() : {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// POST /api/settings — save / overwrite
app.post('/api/settings', async (req, res) => {
  try {
    await db.collection('settings').doc('main').set(req.body, { merge: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// ────────────────────────────────────────────────────────────
//  SPA fallback — serve index.html for everything else
// ────────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🍔 Food Lovers server running at http://localhost:${PORT}`);
  console.log(`📋 Admin panel at            http://localhost:${PORT}/admin.html\n`);
});
