import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { AppModule } from './app.module';
import { User } from './schemas';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) throw new Error('Thiếu ADMIN_EMAIL / ADMIN_PASSWORD');
  await app.get<Model<User>>(getModelToken(User.name)).updateOne(
    { email: email.toLowerCase() },
    { $setOnInsert: { fullName: 'Admin', password: await bcrypt.hash(password, 10), role: 'ADMIN' } },
    { upsert: true },
  );
  await app.close();
}
void seed();
