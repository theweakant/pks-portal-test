import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Types } from 'mongoose';
import { Enrollment } from './schemas/enrollment.schema';

type Pair = { student: Types.ObjectId; course: Types.ObjectId };

@Injectable()
export class EnrollmentRepository {
  constructor(@InjectModel(Enrollment.name) private model: Model<Enrollment>) {}

  exists(pair: Pair, session: ClientSession) { return this.model.exists(pair).session(session); }
  create(pair: Pair, session: ClientSession) { return this.model.create([pair], { session }); }

  findPopulated(filter: Partial<Pair>) {
    return this.model.find(filter)
      .populate('student', 'fullName email')
      .populate('course', 'title category instructor')
      .sort({ createdAt: -1 }).lean();
  }
}
