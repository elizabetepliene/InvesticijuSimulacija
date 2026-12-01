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
   MARKET
   ========================================================= */

export type Instrument = {
  symbol: string;
  name: string;
  type: 'STOCK' | 'ETF';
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

const API_URL =
  'http://localhost:3000';

export async function getInstruments():
  Promise<InstrumentsResult> {
  await initializeDatabase();

  try {
    const response =
      await fetch(
        `${API_URL}/instruments`,
      );

    if (!response.ok) {
      throw new Error(
        'Neizdevās ielādēt instrumentus',
      );
    }

    const instruments: Instrument[] =
      await response.json();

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

    const instruments:
      Instrument[] =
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
        );

    return {
      instruments,
      source: 'CACHE',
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

  const market =
    await getInstruments();

  const priceMap =
    new Map<string, number>(
      market.instruments.map(
        (instrument) => [
          instrument.symbol,
          instrument.price,
        ],
      ),
    );

  const preliminaryPositions =
    localPositions.map(
      (position) => {
        const currentPrice =
          priceMap.get(
            position.symbol,
          ) ??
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
        trade
          .realizedProfitLoss,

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
   RESET PORTFOLIO
   ========================================================= */

export async function resetPortfolio():
  Promise<void> {
  await resetLocalPortfolio();
}