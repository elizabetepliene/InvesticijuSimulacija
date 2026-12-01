import {
  Controller,
  Get,
  Param,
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

    @Query('offset')
    offset?: string,
  ) {
    const parsedLimit =
      Number(limit ?? 50);

    const parsedOffset =
      Number(offset ?? 0);

    return this.instrumentsService.searchCatalog(
      '',
      Number.isFinite(parsedLimit)
        ? parsedLimit
        : 50,
      Number.isFinite(parsedOffset)
        ? parsedOffset
        : 0,
    );
  }

  @Get('search')
  async search(
    @Query('q')
    query = '',

    @Query('limit')
    limit?: string,

    @Query('offset')
    offset?: string,
  ) {
    const parsedLimit =
      Number(limit ?? 50);

    const parsedOffset =
      Number(offset ?? 0);

    return this.instrumentsService.searchCatalog(
      query,
      Number.isFinite(parsedLimit)
        ? parsedLimit
        : 50,
      Number.isFinite(parsedOffset)
        ? parsedOffset
        : 0,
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