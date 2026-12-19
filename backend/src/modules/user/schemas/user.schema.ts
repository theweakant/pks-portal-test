import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type Role = 'STUDENT' | 'ADMIN';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true }) fullName: string;
  @Prop({ required: true, unique: true, lowercase: true, trim: true }) email: string;
  @Prop({ required: true, select: false }) password: string;
  @Prop({ type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' }) role: Role;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
