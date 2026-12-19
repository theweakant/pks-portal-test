import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { AppModule } from './app.module';
import { UserRepository } from './modules/user/user.repository';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) throw new Error('Thiếu ADMIN_EMAIL / ADMIN_PASSWORD');
  await app.get(UserRepository).upsertAdmin(email.toLowerCase(), await bcrypt.hash(password, 10));
  await app.close();
}
void seed();
