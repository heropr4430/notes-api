const express = require('express');
const db = require('./db');
const cache = require('./cache');

function createApp() {
  const app = express();
  app.use(express.json());

  // Còn sống không. Không đụng tới DB hay Redis.
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', version: 'v5'});
  });

  // Sẵn sàng phục vụ chưa: DB và Redis đều phải trả lời.
  app.get('/ready', async (req, res) => {
    const result = { db: 'ok', cache: 'ok' };
    try {
      await db.ping();
    } catch (err) {
      result.db = err.message || 'lỗi';
    }
    try {
      await cache.ping();
    } catch (err) {
      result.cache = err.message || 'lỗi';
    }
    const ok = result.db === 'ok' && result.cache === 'ok';
    res.status(ok ? 200 : 503).json({ status: ok ? 'ready' : 'not ready', ...result });
  });

  app.get('/notes', async (req, res, next) => {
    try {
      const notes = await db.listNotes();
      const views = await cache.incrViews().catch(() => null);
      res.json({ views, notes });
    } catch (err) {
      next(err);
    }
  });

  app.post('/notes', async (req, res, next) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({ error: 'cần trường "text" (chuỗi, không rỗng)' });
    }
    try {
      const note = await db.addNote(text);
      res.status(201).json(note);
    } catch (err) {
      next(err);
    }
  });

  app.get('/stats', async (req, res, next) => {
    try {
      res.json({ views: await cache.getViews() });
    } catch (err) {
      next(err);
    }
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error('[api]', req.method, req.path, '-', err.message);
    res.status(503).json({ error: 'dịch vụ phụ trợ chưa sẵn sàng', detail: err.message });
  });

  return app;
}

module.exports = { createApp };
