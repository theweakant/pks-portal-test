import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { CourseDto, QueryCourseDto, UpdateCourseDto } from './dto/course.dto';
import { Course } from './schemas/course.schema';

@Injectable()
export class CourseRepository {
  constructor(@InjectModel(Course.name) private model: Model<Course>) {}

  findAll(q: QueryCourseDto, includeHidden = false) {
    const title = q.search?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.model.find({
      ...(!includeHidden && { isHidden: false }),
      ...(title && { title: { $regex: title, $options: 'i' } }),
      ...(q.category && { category: q.category }),
    }).sort({ createdAt: -1 });
  }
  findVisibleById(id: string) { return this.model.findOne({ _id: id, isHidden: false }); }
  exists(id: string) { return this.model.exists({ _id: id }); }
  create(dto: CourseDto) { return this.model.create(dto); }

  /** Atomic: chỉ cập nhật nếu capacity mới không thấp hơn số đã ghi danh */
  updateWithinCapacity(id: string, dto: UpdateCourseDto) {
    return this.model.findOneAndUpdate(
      { _id: id, ...(dto.capacity !== undefined && { enrolledCount: { $lte: dto.capacity } }) },
      dto,
      { returnDocument: 'after', runValidators: true },
    );
  }
  deleteIfEmpty(id: string) { return this.model.findOneAndDelete({ _id: id, enrolledCount: 0 }); }

  /** Atomic: chỉ tăng enrolledCount khi còn chỗ */
  incrementIfAvailable(id: string, session: ClientSession) {
    return this.model.findOneAndUpdate(
      { _id: id, isHidden: false, $expr: { $lt: ['$enrolledCount', '$capacity'] } },
      { $inc: { enrolledCount: 1 } },
      { session, returnDocument: 'after' },
    );
  }
  existsVisible(id: string, session: ClientSession) {
    return this.model.exists({ _id: id, isHidden: false }).session(session);
  }
}
