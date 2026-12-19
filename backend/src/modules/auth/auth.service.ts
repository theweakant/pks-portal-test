import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '../user/user.repository';
import type { UserDocument } from '../user/schemas/user.schema';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(private users: UserRepository, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.users.existsByEmail(email)) throw new ConflictException('Email đã tồn tại');
    const password = await bcrypt.hash(dto.password, 10);
    return this.session(await this.users.create({ fullName: dto.fullName, email, password }));
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailWithPassword(dto.email.toLowerCase());
    if (!user || !(await bcrypt.compare(dto.password, user.password)))
      throw new UnauthorizedException('Sai email hoặc mật khẩu');
    return this.session(user);
  }

  private session(u: UserDocument) {
    const { id, fullName, email, role } = u;
    return { accessToken: this.jwt.sign({ sub: id, role }), user: { id, fullName, email, role } };
  }
}
