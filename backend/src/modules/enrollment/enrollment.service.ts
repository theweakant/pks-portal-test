import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, Types } from 'mongoose';
import { isDuplicateKey, vnDate } from '../../utils/helpers';
import { CourseRepository } from '../course/course.repository';
import { EnrollmentRepository } from './enrollment.repository';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectConnection() private db: Connection,
    private enrollments: EnrollmentRepository,
    private courses: CourseRepository,
  ) {}

  async enroll(studentId: string, courseId: string) {
    const pair = { student: new Types.ObjectId(studentId), course: new Types.ObjectId(courseId) };
    const duplicated = new ConflictException('Bạn đã đăng ký khóa học này');
    try {
      await this.db.transaction(async (session) => {
        if (await this.enrollments.exists(pair, session)) throw duplicated;
        if (!(await this.courses.incrementIfAvailable(courseId, session))) {
          if (await this.courses.existsVisible(courseId, session))
            throw new ConflictException('Khóa học đã hết chỗ');
          throw new NotFoundException('Không tìm thấy khóa học');
        }
        await this.enrollments.create(pair, session);
      });
    } catch (e) {
      if (isDuplicateKey(e)) throw duplicated;
      throw e;
    }
    return { success: true, message: 'Ghi danh thành công' };
  }

  listMine(studentId: string) { return this.list({ student: new Types.ObjectId(studentId) }); }
  listByCourse(courseId: string) { return this.list({ course: new Types.ObjectId(courseId) }); }

  private async list(filter: { student?: Types.ObjectId; course?: Types.ObjectId }) {
    const rows = await this.enrollments.findPopulated(filter);
    return rows.map((r) => ({
      id: r._id, student: r.student, course: r.course, status: r.status, enrolledAt: vnDate(r.createdAt),
    }));
  }
}
