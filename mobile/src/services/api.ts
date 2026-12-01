import {
  getCachedInstruments,
  getLocalPortfolio,
  getLocalPositions,
  getLocalTrades,
  getPortfolioSnapshots,
  initializeDatabase,
  resetLocalPortfolio,
  saveInstrumentCache,
  savePortfolioSnapshot,
} from './database';

import {
  buyLocalInstrument,
  sellLocalInstrument,
} from './localTrading';

/* =========================================================
   TYPES
   ========================================================= */

export type InstrumentType =
  | 'STOCK'
  | 'ETF';

export type InstrumentCatalogItem = {
  symbol: string;
  name: string;
  type: InstrumentType;
  currency: string;
};

export type Instrument = {
  symbol: string;
  name: string;
  type: InstrumentType;
  currency?: string;

  price: number;
  changePercent: number;

  previousClose?: number;
  dayHigh?: number;
  dayLow?: number;
  openPrice?: number;

  updatedAt?: number;
};

export type MarketDataSource =
  | 'LIVE'
  | 'CACHE';

export type InstrumentsResult = {
  instruments: Instrument[];
  source: MarketDataSource;
  lastUpdated: string;
};

/* =========================================================
   CONFIG
   ========================================================= */

const API_URL =
  'http://localhost:3000';

/* =========================================================
   CATALOG
   ========================================================= */

export async function getInstrumentCatalog(
  limit = 100,
): Promise<InstrumentCatalogItem[]> {
  const response =
    await fetch(
      `${API_URL}/instruments?limit=${limit}`,
    );

  if (!response.ok) {
    throw new Error(
      'Neizdevās ielādēt instrumentu katalogu.',
    );
  }

  const data: InstrumentCatalogItem[] =
    await response.json();

  return data;
}

/* =========================================================
   SEARCH
   ========================================================= */

export async function searchInstruments(
  query: string,
  limit = 50,
): Promise<InstrumentCatalogItem[]> {
  const response =
    await fetch(
      `${API_URL}/instruments/search?q=${encodeURIComponent(
        query,
      )}&limit=${limit}`,
    );

  if (!response.ok) {
    throw new Error(
      'Neizdevās meklēt instrumentus.',
    );
  }

  const data: InstrumentCatalogItem[] =
    await response.json();

  return data;
}

/* =========================================================
   QUOTE
   ========================================================= */

export async function getInstrumentQuote(
  symbol: string,
): Promise<Instrument> {
  const response =
    await fetch(
      `${API_URL}/instruments/${encodeURIComponent(
        symbol,
      )}`,
    );

  if (!response.ok) {
    throw new Error(
      `Neizdevās ielādēt ${symbol} cenu.`,
    );
  }

  const instrument: Instrument =
    await response.json();

  return instrument;
}

/* =========================================================
   MARKET LIST
   ========================================================= */

export async function getInstruments():
  Promise<InstrumentsResult> {
  await initializeDatabase();

  try {
    /*
     * Paņemam katalogu no backend.
     * Sākumā tikai pirmos 50,
     * lai nesistu Finnhub ar simtiem quote.
     */
    const catalog =
      await getInstrumentCatalog(
        50,
      );

    /*
     * Ielādējam cenas paralēli.
     */
    const quotes =
      await Promise.allSettled(
        catalog.map(
          (instrument) =>
            getInstrumentQuote(
              instrument.symbol,
            ),
        ),
      );

    const instruments =
      quotes
        .filter(
          (
            result,
          ): result is PromiseFulfilledResult<Instrument> =>
            result.status ===
            'fulfilled',
        )
        .map(
          (result) =>
            result.value,
        );

    if (
      instruments.length === 0
    ) {
      throw new Error(
        'Nav pieejamu cenu datu.',
      );
    }

    const now =
      new Date().toISOString();

    await saveInstrumentCache(
      instruments.map(
        (instrument) => ({
          symbol:
            instrument.symbol,

          name:
            instrument.name,

          type:
            instrument.type,

          price:
            instrument.price,

          changePercent:
            instrument.changePercent,

          updatedAt:
            now,
        }),
      ),
    );

    return {
      instruments,
      source: 'LIVE',
      lastUpdated: now,
    };
  } catch (error) {
    const cached =
      await getCachedInstruments();

    if (cached.length === 0) {
      throw error;
    }

    const lastUpdated =
      cached
        .map(
          (item) =>
            item.updatedAt,
        )
        .sort()
        .reverse()[0];

    return {
      instruments:
        cached.map(
          (instrument) => ({
            symbol:
              instrument.symbol,

            name:
              instrument.name,

            type:
              instrument.type,

            price:
              instrument.price,

            changePercent:
              instrument.changePercent,
          }),
        ),

      source:
        'CACHE',

      lastUpdated,
    };
  }
}

/* =========================================================
   AVAILABLE CASH
   ========================================================= */

export async function getAvailableCash():
  Promise<number> {
  const portfolio =
    await getLocalPortfolio();

  return portfolio.cashBalance;
}

/* =========================================================
   BUY
   ========================================================= */

export type BuyTradeRequest = {
  symbol: string;
  quantity: number;
};

export type BuyTradeResponse = {
  success: boolean;
  symbol: string;
  quantity: number;
  price: number;
  total: number;
  remainingCash: number;
  positionQuantity: number;
  averagePurchasePrice: number;
};

export async function buyInstrument(
  trade: BuyTradeRequest,
): Promise<BuyTradeResponse> {
  const result =
    await buyLocalInstrument(
      trade.symbol,
      trade.quantity,
    );

  return {
    success:
      result.success,

    symbol:
      result.symbol,

    quantity:
      result.quantity,

    price:
      result.price,

    total:
      result.total,

    remainingCash:
      result.remainingCash,

    positionQuantity:
      result.positionQuantity,

    averagePurchasePrice:
      result.averagePurchasePrice,
  };
}

/* =========================================================
   SELL
   ========================================================= */

export type SellTradeRequest = {
  symbol: string;
  quantity: number;
};

export type SellTradeResponse = {
  success: boolean;
  symbol: string;
  quantity: number;
  price: number;
  total: number;
  realizedProfitLoss: number;
  remainingCash: number;
  remainingQuantity: number;
};

export async function sellInstrument(
  trade: SellTradeRequest,
): Promise<SellTradeResponse> {
  const result =
    await sellLocalInstrument(
      trade.symbol,
      trade.quantity,
    );

  return {
    success:
      result.success,

    symbol:
      result.symbol,

    quantity:
      result.quantity,

    price:
      result.price,

    total:
      result.total,

    realizedProfitLoss:
      result.realizedProfitLoss,

    remainingCash:
      result.remainingCash,

    remainingQuantity:
      result.remainingQuantity,
  };
}

/* =========================================================
   PORTFOLIO TYPES
   ========================================================= */

export type PortfolioPosition = {
  symbol: string;
  quantity: number;
  currentPrice: number;
  averagePurchasePrice: number;
  marketValue: number;
  investedCost: number;
  profitLoss: number;
  profitLossPercent: number;
  concentrationPercent: number;
};

export type PortfolioResponse = {
  cash: number;
  investedValue: number;
  totalValue: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  highestConcentration: number;

  riskLevel:
    | 'HIGH'
    | 'NORMAL';

  positions:
    PortfolioPosition[];
};

/* =========================================================
   PORTFOLIO
   ========================================================= */

export async function getPortfolio():
  Promise<PortfolioResponse> {
  await initializeDatabase();

  const portfolio =
    await getLocalPortfolio();

  const localPositions =
    await getLocalPositions();

  if (
    localPositions.length === 0
  ) {
    await savePortfolioSnapshot(
      portfolio.cashBalance,
      portfolio.cashBalance,
      0,
    );

    return {
      cash:
        portfolio.cashBalance,

      investedValue:
        0,

      totalValue:
        portfolio.cashBalance,

      totalProfitLoss:
        0,

      totalProfitLossPercent:
        0,

      highestConcentration:
        0,

      riskLevel:
        'NORMAL',

      positions:
        [],
    };
  }

  /*
   * Portfelim nevajag visu market katalogu.
   * Ielādējam tikai to instrumentu cenas,
   * kas lietotājam jau ir portfelī.
   */
  const quoteResults =
    await Promise.allSettled(
      localPositions.map(
        (position) =>
          getInstrumentQuote(
            position.symbol,
          ),
      ),
    );

  const quoteMap =
    new Map<
      string,
      Instrument
    >();

  quoteResults.forEach(
    (result) => {
      if (
        result.status ===
        'fulfilled'
      ) {
        quoteMap.set(
          result.value.symbol,
          result.value,
        );
      }
    },
  );

  const cached =
    await getCachedInstruments();

  const cachedMap =
    new Map(
      cached.map(
        (item) => [
          item.symbol,
          item,
        ],
      ),
    );

  const preliminaryPositions =
    localPositions.map(
      (position) => {
        const liveQuote =
          quoteMap.get(
            position.symbol,
          );

        const cachedQuote =
          cachedMap.get(
            position.symbol,
          );

        const currentPrice =
          liveQuote?.price ??
          cachedQuote?.price ??
          position
            .averagePurchasePrice;

        const marketValue =
          position.quantity *
          currentPrice;

        const investedCost =
          position.quantity *
          position
            .averagePurchasePrice;

        const profitLoss =
          marketValue -
          investedCost;

        const profitLossPercent =
          investedCost === 0
            ? 0
            : (
                profitLoss /
                investedCost
              ) * 100;

        return {
          symbol:
            position.symbol,

          quantity:
            position.quantity,

          currentPrice,

          averagePurchasePrice:
            position
              .averagePurchasePrice,

          marketValue,

          investedCost,

          profitLoss,

          profitLossPercent,

          concentrationPercent:
            0,
        };
      },
    );

  const investedValue =
    preliminaryPositions.reduce(
      (
        sum,
        position,
      ) =>
        sum +
        position.marketValue,

      0,
    );

  const investedCost =
    preliminaryPositions.reduce(
      (
        sum,
        position,
      ) =>
        sum +
        position.investedCost,

      0,
    );

  const positions:
    PortfolioPosition[] =
      preliminaryPositions.map(
        (position) => ({
          ...position,

          concentrationPercent:
            investedValue === 0
              ? 0
              : (
                  position.marketValue /
                  investedValue
                ) * 100,
        }),
      );

  const totalProfitLoss =
    investedValue -
    investedCost;

  const totalProfitLossPercent =
    investedCost === 0
      ? 0
      : (
          totalProfitLoss /
          investedCost
        ) * 100;

  const totalValue =
    portfolio.cashBalance +
    investedValue;

  const highestConcentration =
    positions.reduce(
      (
        highest,
        position,
      ) =>
        Math.max(
          highest,
          position
            .concentrationPercent,
        ),

      0,
    );

  const riskLevel:
    'HIGH' | 'NORMAL' =
      highestConcentration > 50
        ? 'HIGH'
        : 'NORMAL';

  await savePortfolioSnapshot(
    totalValue,
    portfolio.cashBalance,
    investedValue,
  );

  return {
    cash:
      portfolio.cashBalance,

    investedValue,

    totalValue,

    totalProfitLoss,

    totalProfitLossPercent,

    highestConcentration,

    riskLevel,

    positions,
  };
}

/* =========================================================
   TRADE HISTORY
   ========================================================= */

export type TradeHistoryItem = {
  id: number;
  type:
    | 'BUY'
    | 'SELL';
  symbol: string;
  quantity: number;
  price: number;
  total: number;
  realizedProfitLoss?: number;
  createdAt: string;
};

export async function getTradeHistory():
  Promise<TradeHistoryItem[]> {
  const trades =
    await getLocalTrades();

  return trades.map(
    (trade) => ({
      id:
        trade.id,

      type:
        trade.type,

      symbol:
        trade.symbol,

      quantity:
        trade.quantity,

      price:
        trade.price,

      total:
        trade.total,

      realizedProfitLoss:
        trade.realizedProfitLoss,

      createdAt:
        trade.createdAt,
    }),
  );
}

/* =========================================================
   PORTFOLIO HISTORY
   ========================================================= */

export type PortfolioHistoryPoint = {
  id: number;
  totalValue: number;
  cashBalance: number;
  investedValue: number;
  createdAt: string;
};

export async function getPortfolioHistory():
  Promise<PortfolioHistoryPoint[]> {
  const snapshots =
    await getPortfolioSnapshots();

  return snapshots.map(
    (snapshot) => ({
      id:
        snapshot.id,

      totalValue:
        snapshot.totalValue,

      cashBalance:
        snapshot.cashBalance,

      investedValue:
        snapshot.investedValue,

      createdAt:
        snapshot.createdAt,
    }),
  );
}

/* =========================================================
   RESET
   ========================================================= */

export async function resetPortfolio():
  Promise<void> {
  await resetLocalPortfolio();
}