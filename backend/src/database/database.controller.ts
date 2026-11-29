import { Controller, Get } from '@nestjs/common';
import { DatabaseService } from './database.service.js';

@Controller('db')
export class DatabaseController {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  @Get('health')
  async health() {
    const rows = await this.databaseService.ping();

    return {
      status: 'ok',
      database: rows,
    };
  }
}