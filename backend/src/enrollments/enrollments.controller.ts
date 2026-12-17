import { ConflictException, Controller, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { AuthGuard, Roles } from '../auth/auth.guard';
import type { AuthRequest } from '../auth/auth.guard';
import { ObjectIdPipe, vnDate } from '../common/utils';
import { Course, Enrollment } from '../schemas';

@Controller('enrollments')
@UseGuards(AuthGuard)
export class EnrollmentsController {
  constructor(
    @InjectConnection() private db: Connection,
    @InjectModel(Course.name) private courses: Model<Course>,
    @InjectModel(Enrollment.name) private enrollments: Model<Enrollment>,
  ) {}

  @Post(':courseId')
  @Roles('STUDENT')
  async enroll(@Req() req: AuthRequest, @Param('courseId', ObjectIdPipe) courseId: string) {
    const data = { student: new Types.ObjectId(req.user.sub), course: new Types.ObjectId(courseId) };
    const duplicated = new ConflictException('Bạn đã đăng ký khóa học này');
    try {
      await this.db.transaction(async (session) => {
        if (await this.enrollments.exists(data).session(session)) throw duplicated;
        // Atomic update: chỉ tăng khi còn chỗ
        const course = await this.courses.findOneAndUpdate(
          { _id: courseId, isHidden: false, $expr: { $lt: ['$enrolledCount', '$capacity'] } },
          { $inc: { enrolledCount: 1 } },
          { session, returnDocument: 'after' },
        );
        if (!course) {
          if (await this.courses.exists({ _id: courseId, isHidden: false }).session(session))
            throw new ConflictException('Khóa học đã hết chỗ');
          throw new NotFoundException('Không tìm thấy khóa học');
        }
        await this.enrollments.create([data], { session });
      });
    } catch (e) {
      if ((e as { code?: number }).code === 11000) throw duplicated;
      throw e;
    }
    return { success: true, message: 'Ghi danh thành công' };
  }

  @Get('me')
  @Roles('STUDENT')
  mine(@Req() req: AuthRequest) {
    return this.list({ student: new Types.ObjectId(req.user.sub) });
  }

  @Get('course/:courseId')
  @Roles('ADMIN')
  byCourse(@Param('courseId', ObjectIdPipe) courseId: string) {
    return this.list({ course: new Types.ObjectId(courseId) });
  }

  private async list(filter: { student?: Types.ObjectId; course?: Types.ObjectId }) {
    const rows = await this.enrollments.find(filter)
      .populate('student', 'fullName email')
      .populate('course', 'title category instructor')
      .sort({ createdAt: -1 }).lean();
    return rows.map((r) => ({
      id: r._id, student: r.student, course: r.course, status: r.status, enrolledAt: vnDate(r.createdAt),
    }));
  }
}
