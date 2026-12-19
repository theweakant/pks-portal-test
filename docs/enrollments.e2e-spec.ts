import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import request from 'supertest';

// Dùng DB riêng cho e2e, tuyệt đối không dùng DB dev (cần MongoDB replica set)
process.env.MONGODB_URI =
  process.env.MONGODB_URI_TEST ??
  'mongodb://localhost:27017/pks-e2e?replicaSet=rs0';

describe('Enrollments (e2e)', () => {
  let app: INestApplication;
  let conn: Connection;
  let http: ReturnType<typeof request>;
  const pw = 'Student@123';
  const stamp = Date.now();
  let adminToken: string;

  // Lấy data thật dù response có bọc trong { data } hay không
  const unwrap = (b: any) => (b && b.data !== undefined ? b.data : b);

  async function registerAndLogin(email: string, fullName: string) {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ fullName, email, password: pw });
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: pw })
      .expect(200);
    const d = unwrap(res.body);
    return (d.accessToken || d.access_token || d.token) as string;
  }

  async function createCourse(capacity: number) {
    const res = await request(app.getHttpServer())
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `Khóa test ${stamp}-${Math.random()}`,
        category: 'Test',
        instructor: 'Tester',
        shortDescription: 'Mô tả ngắn',
        description: 'Mô tả đầy đủ',
        tuitionFee: 100000,
        capacity,
      })
      .expect(201);
    const d = unwrap(res.body);
    return (d._id || d.id) as string;
  }

  beforeAll(async () => {
    // import sau khi đã set MONGODB_URI
    const { AppModule } = await import('../src/app.module');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    conn = app.get<Connection>(getConnectionToken());

    // Tạo admin: đăng ký rồi nâng role trực tiếp trong DB
    const adminEmail = `admin_${stamp}@pks.vn`;
    await registerAndLogin(adminEmail, 'Admin E2E');
    await conn.collection('users').updateOne({ email: adminEmail }, { $set: { role: 'ADMIN' } });
    adminToken = await registerAndLogin(adminEmail, 'Admin E2E'); // login lại để JWT mang role mới
  }, 30000);

  afterAll(async () => {
    // Chỉ drop khi chắc chắn là DB e2e
    if (conn?.name?.includes('e2e')) await conn.dropDatabase();
    await app.close();
  });

  it('chặn ghi danh trùng', async () => {
    const courseId = await createCourse(5);
    const token = await registerAndLogin(`dup_${stamp}@pks.vn`, 'Dup User');
    await request(app.getHttpServer())
      .post(`/api/enrollments/${courseId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(201);
    const res = await request(app.getHttpServer())
      .post(`/api/enrollments/${courseId}`)
      .set('Authorization', `Bearer ${token}`);
    expect([400, 409]).toContain(res.status);
  });

  it('chặn ghi danh khi hết chỗ', async () => {
    const courseId = await createCourse(1);
    const t1 = await registerAndLogin(`full1_${stamp}@pks.vn`, 'Full One');
    const t2 = await registerAndLogin(`full2_${stamp}@pks.vn`, 'Full Two');
    await request(app.getHttpServer())
      .post(`/api/enrollments/${courseId}`)
      .set('Authorization', `Bearer ${t1}`)
      .expect(201);
    const res = await request(app.getHttpServer())
      .post(`/api/enrollments/${courseId}`)
      .set('Authorization', `Bearer ${t2}`);
    expect([400, 409]).toContain(res.status);
  });

  it('Race condition: 5 request đồng thời vào suất cuối chỉ 1 thành công', async () => {
    const courseId = await createCourse(1);
    const tokens = await Promise.all(
      [1, 2, 3, 4, 5].map((i) => registerAndLogin(`race${i}_${stamp}@pks.vn`, `Race ${i}`)),
    );
    const results = await Promise.all(
      tokens.map((t) =>
        request(app.getHttpServer())
          .post(`/api/enrollments/${courseId}`)
          .set('Authorization', `Bearer ${t}`),
      ),
    );
    const ok = results.filter((r) => r.status === 201).length;
    expect(ok).toBe(1);

    const detail = await request(app.getHttpServer()).get(`/api/courses/${courseId}`).expect(200);
    const d = unwrap(detail.body);
    expect(d.enrolledCount).toBe(1);
  }, 30000);

  it('student không được xem danh sách ghi danh của course (403)', async () => {
    const courseId = await createCourse(2);
    const token = await registerAndLogin(`stu_${stamp}@pks.vn`, 'Student X');
    await request(app.getHttpServer())
      .get(`/api/enrollments/course/${courseId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });
});