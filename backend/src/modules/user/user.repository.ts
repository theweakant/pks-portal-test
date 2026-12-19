import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class UserRepository {
  constructor(@InjectModel(User.name) private model: Model<User>) {}

  findById(id: string) { return this.model.findById(id); }
  findByEmailWithPassword(email: string) { return this.model.findOne({ email }).select('+password'); }
  existsByEmail(email: string) { return this.model.exists({ email }); }
  create(data: Pick<User, 'fullName' | 'email' | 'password'>) { return this.model.create(data); }
  upsertAdmin(email: string, password: string) {
    return this.model.updateOne(
      { email },
      { $setOnInsert: { fullName: 'Admin', password, role: 'ADMIN' } },
      { upsert: true },
    );
  }
}
