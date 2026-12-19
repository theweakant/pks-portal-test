import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard, Roles } from '../auth/auth.guard';
import { ObjectIdPipe } from '../../utils/helpers';
import { CourseService } from './course.service';
import { CourseDto, QueryCourseDto, UpdateCourseDto } from './dto/course.dto';

@Controller('courses')
export class CourseController {
  constructor(private service: CourseService) {}

  @Get()
  list(@Query() q: QueryCourseDto) { return this.service.list(q); }

  @Get('admin/all')
  @UseGuards(AuthGuard) @Roles('ADMIN')
  listAll() { return this.service.listAll(); }

  @Get(':id')
  detail(@Param('id', ObjectIdPipe) id: string) { return this.service.detail(id); }

  @Post()
  @UseGuards(AuthGuard) @Roles('ADMIN')
  create(@Body() dto: CourseDto) { return this.service.create(dto); }

  @Patch(':id')
  @UseGuards(AuthGuard) @Roles('ADMIN')
  update(@Param('id', ObjectIdPipe) id: string, @Body() dto: UpdateCourseDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard) @Roles('ADMIN')
  remove(@Param('id', ObjectIdPipe) id: string) { return this.service.remove(id); }
}
