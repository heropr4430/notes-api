// Đọc cấu hình từ biến môi trường. Giá trị mặc định chỉ dùng cho máy dev.
module.exports = {
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL || 'postgres://notes:notes@localhost:5432/notes',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
};
