import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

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

export const CourseSchema = SchemaFactory.createForClass(Course);
