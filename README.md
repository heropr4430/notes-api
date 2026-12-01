# notes-api

API ghi chú nhỏ. Lưu ghi chú vào PostgreSQL, đếm lượt xem danh sách bằng Redis.

## Chạy trên máy dev

Cần Node 22 trở lên.

```bash
npm ci          # cài thư viện theo package-lock.json
npm run dev     # chạy, tự khởi động lại khi sửa code (nodemon)
npm test        # chạy test
npm start       # chạy như production
```

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `PORT` | `3000` | Cổng app nghe |
| `DATABASE_URL` | `postgres://notes:notes@localhost:5432/notes` | Kết nối PostgreSQL |
| `REDIS_URL` | `redis://localhost:6379` | Kết nối Redis |

Mẫu ở `.env.example`. Bảng `notes` tự tạo ở lần dùng đầu tiên.

## Endpoint

| Method | Đường dẫn | Trả về |
| --- | --- | --- |
| GET | `/health` | `{"status":"ok"}` nếu app còn sống. Không cần DB, Redis |
| GET | `/ready` | `200` nếu DB và Redis đều trả lời, ngược lại `503` |
| GET | `/notes` | 100 ghi chú mới nhất, kèm số lượt xem |
| POST | `/notes` | Thêm ghi chú. Body: `{"text": "..."}` |
| GET | `/stats` | Số lượt xem danh sách |

Ví dụ:

```bash
curl -X POST -H 'Content-Type: application/json' -d '{"text":"mua sữa"}' localhost:3000/notes
curl localhost:3000/notes
```

App bắt tín hiệu `SIGTERM` để đóng kết nối gọn rồi mới thoát.
