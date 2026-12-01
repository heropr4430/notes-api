# giai đoạn 1: chuẩn bị file
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
# chạy lúc BUILD
RUN npm ci --omit dev
COPY src/ ./src/

# giai đoạn 2: bắt đầu lại từ node sạch
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
# chỉ lấy /app từ giai đoạn 1
COPY --from=builder /app ./
# không chạy bằng root
USER node
# ghi chú cổng app nghe
EXPOSE 3000
# chạy lúc CONTAINER khởi động
CMD ["npm", "start"]
