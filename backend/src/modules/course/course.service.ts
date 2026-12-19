import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CourseRepository } from './course.repository';
import { CourseDto, QueryCourseDto, UpdateCourseDto } from './dto/course.dto';

@Injectable()
export class CourseService {
  constructor(private courses: CourseRepository) {}

  list(q: QueryCourseDto) { return this.courses.findAll(q); }
  listAll() { return this.courses.findAll({}, true); }
  create(dto: CourseDto) { return this.courses.create(dto); }

  async detail(id: string) {
    const course = await this.courses.findVisibleById(id);
    if (!course) throw new NotFoundException('Không tìm thấy khóa học');
    return course;
  }

  async update(id: string, dto: UpdateCourseDto) {
    const course = await this.courses.updateWithinCapacity(id, dto);
    if (course) return course;
    if (await this.courses.exists(id))
      throw new BadRequestException('Capacity không được thấp hơn số học viên đã ghi danh');
    throw new NotFoundException('Không tìm thấy khóa học');
  }

  async remove(id: string) {
    if (await this.courses.deleteIfEmpty(id)) return { success: true };
    if (await this.courses.exists(id))
      throw new ConflictException('Khóa học đã có học viên, hãy ẩn thay vì xóa');
    throw new NotFoundException('Không tìm thấy khóa học');
  }
}
