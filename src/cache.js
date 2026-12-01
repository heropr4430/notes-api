const { createClient } = require('redis');
const { redisUrl } = require('./config');

const client = createClient({
  url: redisUrl,
  // Mất kết nối thì báo lỗi ngay, không xếp hàng chờ.
  disableOfflineQueue: true,
  socket: { reconnectStrategy: (retries) => Math.min(retries * 500, 5000) },
});

// Không in cùng một lỗi liên tục: tối đa 1 dòng mỗi 30 giây.
let lastError = '';
let lastLogged = 0;
client.on('error', (err) => {
  const msg = err.message || err.code || 'lỗi không rõ';
  const now = Date.now();
  if (msg !== lastError || now - lastLogged > 30000) {
    console.error('[cache] lỗi kết nối:', msg);
    lastError = msg;
    lastLogged = now;
  }
});
client.on('ready', () => console.log('[cache] đã kết nối Redis'));

function start() {
  client.connect().catch(() => {});
}

function incrViews() {
  return client.incr('notes:views');
}

async function getViews() {
  return Number(await client.get('notes:views')) || 0;
}

async function ping() {
  await client.ping();
}

async function stop() {
  if (client.isOpen) await client.quit();
}

module.exports = { start, incrViews, getViews, ping, stop };
