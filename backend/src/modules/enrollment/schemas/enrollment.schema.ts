import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Enrollment {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) student: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Course', required: true }) course: Types.ObjectId;
  @Prop({ default: 'CONFIRMED' }) status: string;
  createdAt: Date;
}

export const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);
// Chặn đăng ký trùng ở tầng DB
EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
