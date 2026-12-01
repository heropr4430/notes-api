const { port } = require('./config');
const { createApp } = require('./app');
const db = require('./db');
const cache = require('./cache');

cache.start();

const server = createApp().listen(port, () => {
  console.log(`notes-api đang nghe cổng ${port}`);
});

// Nhận tín hiệu tắt (docker stop gửi SIGTERM): đóng gọn rồi thoát.
function shutdown(signal) {
  console.log(`nhận ${signal}, đang tắt...`);
  server.close(() => {
    Promise.allSettled([db.close(), cache.stop()]).then(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 8000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
