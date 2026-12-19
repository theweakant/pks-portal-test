import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, Roles } from '../auth/auth.guard';
import type { AuthRequest } from '../auth/auth.guard';
import { ObjectIdPipe } from '../../utils/helpers';
import { EnrollmentService } from './enrollment.service';

@Controller('enrollments')
@UseGuards(AuthGuard)
export class EnrollmentController {
  constructor(private service: EnrollmentService) {}

  @Post(':courseId')
  @Roles('STUDENT')
  enroll(@Req() req: AuthRequest, @Param('courseId', ObjectIdPipe) courseId: string) {
    return this.service.enroll(req.user.sub, courseId);
  }

  @Get('me')
  @Roles('STUDENT')
  mine(@Req() req: AuthRequest) { return this.service.listMine(req.user.sub); }

  @Get('course/:courseId')
  @Roles('ADMIN')
  byCourse(@Param('courseId', ObjectIdPipe) courseId: string) { return this.service.listByCourse(courseId); }
}
