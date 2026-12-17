import { Body, ConflictException, Controller, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { HydratedDocument, Model } from 'mongoose';
import { User } from '../schemas';

class LoginDto {
  @IsEmail() email: string;
  @IsString() @MinLength(6) @MaxLength(72) password: string;
}
class RegisterDto extends LoginDto {
  @IsString() @IsNotEmpty() fullName: string;
}

@Controller('auth')
export class AuthController {
  constructor(@InjectModel(User.name) private users: Model<User>, private jwt: JwtService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.users.exists({ email })) throw new ConflictException('Email đã tồn tại');
    const password = await bcrypt.hash(dto.password, 10);
    return this.session(await this.users.create({ fullName: dto.fullName, email, password }));
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto) {
    const user = await this.users.findOne({ email: dto.email.toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(dto.password, user.password)))
      throw new UnauthorizedException('Sai email hoặc mật khẩu');
    return this.session(user);
  }

  private session(u: HydratedDocument<User>) {
    const { id, fullName, email, role } = u;
    return { accessToken: this.jwt.sign({ sub: id, role }), user: { id, fullName, email, role } };
  }
}
