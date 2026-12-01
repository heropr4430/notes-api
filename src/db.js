const { Pool } = require('pg');
const { databaseUrl } = require('./config');

// Pool chỉ mở kết nối khi có truy vấn đầu tiên.
const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 3000 });
pool.on('error', (err) => console.error('[db] lỗi kết nối:', err.message));

let schemaReady = null;

// Tạo bảng ở lần dùng đầu tiên. Lỗi thì lần sau thử lại.
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = pool
      .query(`CREATE TABLE IF NOT EXISTS notes (
        id SERIAL PRIMARY KEY,
        text TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`)
      .catch((err) => {
        schemaReady = null;
        throw err;
      });
  }
  return schemaReady;
}

async function listNotes() {
  await ensureSchema();
  const { rows } = await pool.query('SELECT id, text, created_at FROM notes ORDER BY id DESC LIMIT 100');
  return rows;
}

async function addNote(text) {
  await ensureSchema();
  const { rows } = await pool.query(
    'INSERT INTO notes (text) VALUES ($1) RETURNING id, text, created_at',
    [text],
  );
  return rows[0];
}

async function ping() {
  await pool.query('SELECT 1');
}

function close() {
  return pool.end();
}

module.exports = { listNotes, addNote, ping, close };
