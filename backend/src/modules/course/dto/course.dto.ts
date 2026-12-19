import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CourseDto {
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsNotEmpty() category: string;
  @IsString() @IsNotEmpty() instructor: string;
  @IsString() @IsNotEmpty() shortDescription: string;
  @IsOptional() @IsString() description?: string;
  @IsNumber() @Min(0) tuitionFee: number;
  @IsInt() @Min(1) capacity: number;
  @IsOptional() @IsBoolean() isHidden?: boolean;
}

export class UpdateCourseDto extends PartialType(CourseDto, { skipNullProperties: false }) {}

export class QueryCourseDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() category?: string;
}
