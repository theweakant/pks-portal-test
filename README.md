# PKS Course & Enrollment Portal

Mini web-app tra cứu, quản lý và ghi danh khóa học.
Stack: React (Vite, TypeScript) + NestJS + MongoDB (Mongoose).

## Yêu cầu
- Node.js >= 18
- Docker Desktop (khuyến nghị) hoặc MongoDB chạy dạng replica set

## 1. Cấu hình Database
MongoDB **phải chạy replica set** vì ghi danh dùng Transaction.

**Cách 1: Docker (khuyến nghị)**
```bash
docker compose up -d
```

**Cách 2: MongoDB local / Atlas**
- Local: thêm vào `mongod.cfg` rồi restart service, sau đó chạy `rs.initiate()` trong mongosh
  ```yaml
  replication:
    replSetName: rs0
  ```
- Atlas: dùng sẵn replica set, chỉ cần lấy connection string.

## 2. Backend
```bash
cd backend
cp .env.example .env     # chỉnh lại giá trị nếu cần
npm install
npm run seed             # tạo admin + dữ liệu mẫu
npm run start:dev
```

| Biến (`backend/.env`) | Ý nghĩa | Ví dụ |
|---|---|---|
| `PORT` | Cổng API | `3000` |
| `MONGODB_URI` | Chuỗi kết nối DB | `mongodb://localhost:27017/pks-portal?replicaSet=rs0` |
| `JWT_SECRET` | Khóa ký JWT | `change_me` |
| `JWT_EXPIRES_IN` | Thời hạn token | `1d` |

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs (đổi theo path trong `main.ts`)

## 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

| Biến (`frontend/.env`) | Ví dụ |
|---|---|
| `VITE_API_URL` | `http://localhost:3000/api` |

Truy cập: http://localhost:5173

## 4. Tài khoản Demo
| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@pks.vn | Admin@123 |
| Student | an@pks.vn | Student@123 |

(Được tạo bởi `npm run seed`. Chưa seed thì đăng ký Student trên giao diện;
muốn tạo Admin thủ công, đổi `role` của user trong DB thành `admin`.)

## Chống Race Condition
Transaction + atomic update có điều kiện (`enrolledCount < capacity`)
+ unique index `(student, course)`.