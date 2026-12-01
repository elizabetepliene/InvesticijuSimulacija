import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

type InstrumentType =
  | 'STOCK'
  | 'ETF';

type FinnhubSymbol = {
  currency?: string;
  description?: string;
  displaySymbol?: string;
  figi?: string;
  mic?: string;
  symbol?: string;
  type?: string;
};

type FinnhubQuote = {
  c: number;
  d: number | null;
  dp: number | null;
  h: number;
  l: number;
  o: number;
  pc: number;
  t: number;
};

export type InstrumentCatalogItem = {
  symbol: string;
  name: string;
  type: InstrumentType;
  currency: string;
};

export type InstrumentQuote = {
  symbol: string;
  name: string;
  type: InstrumentType;
  currency: string;

  price: number;
  change: number;
  changePercent: number;

  previousClose: number;
  dayHigh: number;
  dayLow: number;
  openPrice: number;

  updatedAt: number;
};

@Injectable()
export class InstrumentsService {
  private catalogCache:
    InstrumentCatalogItem[] | null =
    null;

  private catalogCacheTimestamp = 0;

  private readonly catalogCacheDurationMs =
    24 * 60 * 60 * 1000;

  private quoteCache =
    new Map<
      string,
      {
        data: InstrumentQuote;
        timestamp: number;
      }
    >();

  private readonly quoteCacheDurationMs =
    60 * 1000;

  constructor(
    private readonly configService:
      ConfigService,
  ) {}

  /* =======================================================
     CATALOG
     ======================================================= */

  async getCatalog():
    Promise<
      InstrumentCatalogItem[]
    > {
    const now = Date.now();

    if (
      this.catalogCache &&
      now -
        this.catalogCacheTimestamp <
        this.catalogCacheDurationMs
    ) {
      return this.catalogCache;
    }

    const apiKey =
      this.getApiKey();

    const url =
      `https://finnhub.io/api/v1/stock/symbol` +
      `?exchange=US` +
      `&token=${encodeURIComponent(
        apiKey,
      )}`;

    const response =
      await fetch(url);

    if (!response.ok) {
      if (this.catalogCache) {
        return this.catalogCache;
      }

      throw new InternalServerErrorException(
        `Finnhub catalog HTTP ${response.status}`,
      );
    }

    const data: FinnhubSymbol[] =
      await response.json();

    const catalog =
      data
        .map(
          (
            item,
          ):
            | InstrumentCatalogItem
            | null => {
            const symbol =
              item.symbol?.trim();

            const name =
              item.description?.trim();

            if (
              !symbol ||
              !name
            ) {
              return null;
            }

            const type =
              this.mapInstrumentType(
                item.type,
              );

            if (!type) {
              return null;
            }

            /*
             * Izlaižam warrantus,
             * units, preferred u.c.
             * sarežģītus tickerus.
             */
            if (
              !/^[A-Z]{1,6}$/.test(
                symbol,
              )
            ) {
              return null;
            }

            return {
              symbol,
              name,
              type,
              currency:
                item.currency ??
                'USD',
            };
          },
        )
        .filter(
          (
            item,
          ): item is InstrumentCatalogItem =>
            item !== null,
        );

    /*
     * Noņemam iespējamos
     * dublikātus pēc symbol.
     */
    const uniqueCatalog =
      Array.from(
        new Map(
          catalog.map(
            (item) => [
              item.symbol,
              item,
            ],
          ),
        ).values(),
      );

    uniqueCatalog.sort(
      (a, b) =>
        a.symbol.localeCompare(
          b.symbol,
        ),
    );

    this.catalogCache =
      uniqueCatalog;

    this.catalogCacheTimestamp =
      Date.now();

    return uniqueCatalog;
  }

  /* =======================================================
     QUOTE
     ======================================================= */

  async getQuote(
    symbol: string,
  ): Promise<InstrumentQuote> {
    const normalizedSymbol =
      symbol
        .trim()
        .toUpperCase();

    const cached =
      this.quoteCache.get(
        normalizedSymbol,
      );

    if (
      cached &&
      Date.now() -
        cached.timestamp <
        this.quoteCacheDurationMs
    ) {
      return cached.data;
    }

    const catalog =
      await this.getCatalog();

    const instrument =
      catalog.find(
        (item) =>
          item.symbol ===
          normalizedSymbol,
      );

    if (!instrument) {
      throw new NotFoundException(
        `Instruments ${normalizedSymbol} nav atrasts.`,
      );
    }

    const apiKey =
      this.getApiKey();

    const url =
      `https://finnhub.io/api/v1/quote` +
      `?symbol=${encodeURIComponent(
        normalizedSymbol,
      )}` +
      `&token=${encodeURIComponent(
        apiKey,
      )}`;

    const response =
      await fetch(url);

    if (!response.ok) {
      throw new InternalServerErrorException(
        `Finnhub quote HTTP ${response.status}`,
      );
    }

    const quote: FinnhubQuote =
      await response.json();

    if (
      !quote ||
      typeof quote.c !==
        'number' ||
      quote.c <= 0
    ) {
      throw new NotFoundException(
        `Cena instrumentam ${normalizedSymbol} nav pieejama.`,
      );
    }

    const result:
      InstrumentQuote = {
        symbol:
          instrument.symbol,

        name:
          instrument.name,

        type:
          instrument.type,

        currency:
          instrument.currency,

        price:
          quote.c,

        change:
          quote.d ?? 0,

        changePercent:
          quote.dp ?? 0,

        previousClose:
          quote.pc ?? 0,

        dayHigh:
          quote.h ?? 0,

        dayLow:
          quote.l ?? 0,

        openPrice:
          quote.o ?? 0,

        updatedAt:
          quote.t,
      };

    this.quoteCache.set(
      normalizedSymbol,
      {
        data: result,
        timestamp: Date.now(),
      },
    );

    return result;
  }

  /* =======================================================
     SEARCH
     ======================================================= */

  async searchCatalog(
    query: string,
    limit = 50,
  ): Promise<
    InstrumentCatalogItem[]
  > {
    const catalog =
      await this.getCatalog();

    const normalizedQuery =
      query
        .trim()
        .toLowerCase();

    const safeLimit =
      Math.min(
        Math.max(limit, 1),
        100,
      );

    if (!normalizedQuery) {
      return catalog.slice(
        0,
        safeLimit,
      );
    }

    return catalog
      .filter(
        (instrument) =>
          instrument.symbol
            .toLowerCase()
            .includes(
              normalizedQuery,
            ) ||
          instrument.name
            .toLowerCase()
            .includes(
              normalizedQuery,
            ),
      )
      .slice(
        0,
        safeLimit,
      );
  }

  /* =======================================================
     HELPERS
     ======================================================= */

  private getApiKey():
    string {
    const apiKey =
      this.configService.get<string>(
        'FINNHUB_API_KEY',
      );

    if (!apiKey) {
      throw new InternalServerErrorException(
        'FINNHUB_API_KEY nav konfigurēts.',
      );
    }

    return apiKey;
  }

  private mapInstrumentType(
    finnhubType?: string,
  ): InstrumentType | null {
    if (!finnhubType) {
      return null;
    }

    const normalized =
      finnhubType.toLowerCase();

    if (
      normalized.includes(
        'common stock',
      ) ||
      normalized ===
        'common stock'
    ) {
      return 'STOCK';
    }

    if (
      normalized.includes(
        'etp',
      ) ||
      normalized.includes(
        'etf',
      )
    ) {
      return 'ETF';
    }

    return null;
  }
}