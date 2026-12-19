import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { isDuplicateKey } from './helpers';

@Catch()
export class ErrorFilter implements ExceptionFilter {
  catch(e: unknown, host: ArgumentsHost) {
    let statusCode = 500;
    let message: unknown = 'Lỗi hệ thống';
    if (e instanceof HttpException) {
      statusCode = e.getStatus();
      const body = e.getResponse();
      message = typeof body === 'object' && 'message' in body ? body.message : e.message;
    } else if (isDuplicateKey(e)) {
      statusCode = 409;
      message = 'Dữ liệu đã tồn tại';
    } else new Logger('ErrorFilter').error(e);
    host.switchToHttp().getResponse<Response>().status(statusCode)
      .json({ success: false, error: { statusCode, message, timestamp: new Date().toISOString() } });
  }
}
