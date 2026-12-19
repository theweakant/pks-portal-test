import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthRequest } from '../auth/auth.guard';
import { UserService } from './user.service';

@Controller('users')
@UseGuards(AuthGuard)
export class UserController {
  constructor(private service: UserService) {}

  @Get('me')
  me(@Req() req: AuthRequest) {
    return this.service.getProfile(req.user.sub);
  }
}
