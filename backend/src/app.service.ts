import { Injectable } from '@nestjs/common';
import { vnDate } from './utils/helpers';

@Injectable()
export class AppService {
  health() { return { status: 'ok', date: vnDate(new Date()) }; }
}
