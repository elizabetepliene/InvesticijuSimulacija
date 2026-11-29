import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';

import { TradesService } from './trades.service.js';

import { InstrumentsService } from '../instruments/instruments.service.js';

@Controller('trades')
export class TradesController {
  constructor(
    private readonly tradesService:
      TradesService,

    private readonly instrumentsService:
      InstrumentsService,
  ) {}

  @Post('buy')
  async buy(
    @Body()
    body: {
      symbol: string;
      quantity: number;
    },
  ) {
    const instrument =
      await this.instrumentsService.findBySymbol(
        body.symbol,
      );

    if (!instrument) {
      throw new BadRequestException(
        'Instrument not found',
      );
    }

    return this.tradesService.buy(
      instrument.symbol,
      body.quantity,
      instrument.price,
    );
  }

  @Post('sell')
  async sell(
    @Body()
    body: {
      symbol: string;
      quantity: number;
    },
  ) {
    const instrument =
      await this.instrumentsService.findBySymbol(
        body.symbol,
      );

    if (!instrument) {
      throw new BadRequestException(
        'Instrument not found',
      );
    }

    return this.tradesService.sell(
      instrument.symbol,
      body.quantity,
      instrument.price,
    );
  }

  @Get('portfolio')
  async getPortfolio() {
    const instruments =
      await this.instrumentsService.findAll();

    const prices =
      Object.fromEntries(
        instruments.map(
          (instrument) => [
            instrument.symbol,
            instrument.price,
          ],
        ),
      );

    return this.tradesService.getPortfolio(
      prices,
    );
  }

  @Get('history')
  async getHistory() {
    return this.tradesService.getHistory();
  }
}