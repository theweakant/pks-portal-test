# ERD

```mermaid
erDiagram
  USER ||--o{ ENROLLMENT : "đăng ký"
  COURSE ||--o{ ENROLLMENT : "có"
  USER {
    ObjectId _id PK
    string fullName
    string email UK
    string password "bcrypt, salt >= 10, select false"
    string role "STUDENT | ADMIN"
    date createdAt
    date updatedAt
  }
  COURSE {
    ObjectId _id PK
    string title
    string category "index"
    string instructor
    string shortDescription
    string description
    number tuitionFee "min 0"
    number capacity "min 1"
    number enrolledCount "min 0, default 0"
    boolean isHidden "default false"
    date createdAt
    date updatedAt
  }
  ENROLLMENT {
    ObjectId _id PK
    ObjectId student FK
    ObjectId course FK
    string status "default CONFIRMED"
    date createdAt "thời gian đăng ký"
    date updatedAt
  }
```

## Ràng buộc và nghiệp vụ
- Unique index `(student, course)`: chặn đăng ký trùng ở tầng DB.
- Ghi danh: Transaction + atomic update, chỉ tăng `enrolledCount` khi `enrolledCount < capacity`.
- `capacity` không được đặt thấp hơn `enrolledCount`.
- Không xóa course đã có học viên, chỉ ẩn bằng `isHidden`.
- Ngày lưu dạng ISO (UTC), hiển thị `YYYY-MM-DD` theo múi giờ `Asia/Ho_Chi_Minh`.