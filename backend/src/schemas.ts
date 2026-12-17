import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';

export type Role = 'STUDENT' | 'ADMIN';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true }) fullName: string;
  @Prop({ required: true, unique: true, lowercase: true, trim: true }) email: string;
  @Prop({ required: true, select: false }) password: string;
  @Prop({ type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' }) role: Role;
}

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true }) title: string;
  @Prop({ required: true, index: true }) category: string;
  @Prop({ required: true }) instructor: string;
  @Prop({ required: true }) shortDescription: string;
  @Prop({ default: '' }) description: string;
  @Prop({ required: true, min: 0 }) tuitionFee: number;
  @Prop({ required: true, min: 1 }) capacity: number;
  @Prop({ default: 0, min: 0 }) enrolledCount: number;
  @Prop({ default: false }) isHidden: boolean;
}

@Schema({ timestamps: true })
export class Enrollment {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) student: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Course', required: true }) course: Types.ObjectId;
  @Prop({ default: 'CONFIRMED' }) status: string;
  createdAt: Date;
}

const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);
EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export const models = [
  { name: User.name, schema: SchemaFactory.createForClass(User) },
  { name: Course.name, schema: SchemaFactory.createForClass(Course) },
  { name: Enrollment.name, schema: EnrollmentSchema },
];
