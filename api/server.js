require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, cb) => (!origin || allowed.includes(origin)) ? cb(null, true) : cb(new Error('Not allowed by CORS')),
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => res.json({ ok: true }));
app.use('/api/public', require('./routes/public'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin/sites', require('./routes/sites'));
app.use('/api/admin/pages', require('./routes/pages'));
app.use('/api/admin/posts', require('./routes/post'));
app.use('/api/admin/media', require('./routes/media'));
app.use('/api/admin/users', require('./routes/users'));

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
});

mongoose.connect(process.env.MONGO_URI).then(() => {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on port ${port}`));
}).catch(e => { console.error('DB connection failed', e); process.exit(1); });
