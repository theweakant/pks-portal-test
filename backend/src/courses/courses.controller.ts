import { BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { PartialType } from '@nestjs/mapped-types';
import { InjectModel } from '@nestjs/mongoose';
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Model } from 'mongoose';
import { AuthGuard, Roles } from '../auth/auth.guard';
import { ObjectIdPipe } from '../common/utils';
import { Course } from '../schemas';

class CourseDto {
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsNotEmpty() category: string;
  @IsString() @IsNotEmpty() instructor: string;
  @IsString() @IsNotEmpty() shortDescription: string;
  @IsOptional() @IsString() description?: string;
  @IsNumber() @Min(0) tuitionFee: number;
  @IsInt() @Min(1) capacity: number;
  @IsOptional() @IsBoolean() isHidden?: boolean;
}
class UpdateCourseDto extends PartialType(CourseDto, { skipNullProperties: false }) {}

@Controller('courses')
export class CoursesController {
  constructor(@InjectModel(Course.name) private courses: Model<Course>) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('category') category?: string) {
    const title = search && String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.courses.find({
      isHidden: false,
      ...(title && { title: { $regex: title, $options: 'i' } }),
      ...(category && { category: String(category) }),
    }).sort({ createdAt: -1 });
  }

  @Get('admin/all')
  @UseGuards(AuthGuard) @Roles('ADMIN')
  findAllForAdmin() {
    return this.courses.find().sort({ createdAt: -1 });
  }

  @Get(':id')
  async findOne(@Param('id', ObjectIdPipe) id: string) {
    const course = await this.courses.findOne({ _id: id, isHidden: false });
    if (!course) throw new NotFoundException('Không tìm thấy khóa học');
    return course;
  }

  @Post()
  @UseGuards(AuthGuard) @Roles('ADMIN')
  create(@Body() dto: CourseDto) {
    return this.courses.create(dto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard) @Roles('ADMIN')
  async update(@Param('id', ObjectIdPipe) id: string, @Body() dto: UpdateCourseDto) {
    // Điều kiện nằm trong cùng câu update => atomic, không bị ghi danh chen ngang
    const course = await this.courses.findOneAndUpdate(
      { _id: id, ...(dto.capacity !== undefined && { enrolledCount: { $lte: dto.capacity } }) },
      dto,
      { returnDocument: 'after', runValidators: true },
    );
    if (course) return course;
    if (await this.courses.exists({ _id: id }))
      throw new BadRequestException('Capacity không được thấp hơn số học viên đã ghi danh');
    throw new NotFoundException('Không tìm thấy khóa học');
  }

  @Delete(':id')
  @UseGuards(AuthGuard) @Roles('ADMIN')
  async remove(@Param('id', ObjectIdPipe) id: string) {
    if (await this.courses.findOneAndDelete({ _id: id, enrolledCount: 0 })) return { success: true };
    if (await this.courses.exists({ _id: id }))
      throw new ConflictException('Khóa học đã có học viên, hãy ẩn thay vì xóa');
    throw new NotFoundException('Không tìm thấy khóa học');
  }
}
