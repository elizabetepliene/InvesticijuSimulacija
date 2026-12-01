import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';

import {
  InstrumentsService,
} from './instruments.service.js';

@Controller('instruments')
export class InstrumentsController {
  constructor(
    private readonly instrumentsService:
      InstrumentsService,
  ) {}

  @Get()
  async getCatalog(
    @Query('limit')
    limit?: string,
  ) {
    const parsedLimit =
      limit
        ? Number(limit)
        : 100;

    return this.instrumentsService.searchCatalog(
      '',
      Number.isFinite(parsedLimit)
        ? parsedLimit
        : 100,
    );
  }

  @Get('search')
  async search(
    @Query('q')
    query = '',

    @Query('limit')
    limit?: string,
  ) {
    const parsedLimit =
      limit
        ? Number(limit)
        : 50;

    return this.instrumentsService.searchCatalog(
      query,
      Number.isFinite(parsedLimit)
        ? parsedLimit
        : 50,
    );
  }

  @Get(':symbol')
  async getQuote(
    @Param('symbol')
    symbol: string,
  ) {
    return this.instrumentsService.getQuote(
      symbol,
    );
  }
}