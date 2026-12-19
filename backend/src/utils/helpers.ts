import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ObjectIdPipe implements PipeTransform<string, string> {
  transform(v: string) {
    if (!/^[a-f\d]{24}$/i.test(v)) throw new BadRequestException('ID không hợp lệ');
    return v;
  }
}

/** YYYY-MM-DD theo múi giờ Việt Nam */
export const vnDate = (d: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(d);

export const isDuplicateKey = (e: unknown) => (e as { code?: number }).code === 11000;
