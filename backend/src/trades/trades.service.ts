import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import oracledb from 'oracledb';

import { DatabaseService } from '../database/database.service.js';

type InstrumentPriceMap = Record<string, number>;

@Injectable()
export class TradesService {
  private readonly demoUserEmail =
    'demo@investsim.local';

  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  private async getPortfolioId(
    connection: oracledb.Connection,
  ): Promise<number> {
    const result = await connection.execute(
      `
      SELECT p.PORTFOLIO_ID
      FROM INVEST_APP.PORTFOLIOS p
      JOIN INVEST_APP.USERS u
        ON u.USER_ID = p.USER_ID
      WHERE u.EMAIL = :email
      `,
      {
        email: this.demoUserEmail,
      },
      {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
      },
    );

    const rows = result.rows as
      | Array<{ PORTFOLIO_ID: number }>
      | undefined;

    if (!rows || rows.length === 0) {
      throw new NotFoundException(
        'Demo portfolio not found',
      );
    }

    return rows[0].PORTFOLIO_ID;
  }

  async buy(
    symbol: string,
    quantity: number,
    price: number,
  ) {
    if (!symbol || quantity <= 0 || price <= 0) {
      throw new BadRequestException(
        'Invalid trade data',
      );
    }

    const pool =
      await this.databaseService.getPool();

    const connection =
      await pool.getConnection();

    try {
      const portfolioId =
        await this.getPortfolioId(connection);

      const portfolioResult =
        await connection.execute(
          `
          SELECT CASH_BALANCE
          FROM INVEST_APP.PORTFOLIOS
          WHERE PORTFOLIO_ID = :portfolioId
          FOR UPDATE
          `,
          {
            portfolioId,
          },
          {
            outFormat:
              oracledb.OUT_FORMAT_OBJECT,
          },
        );

      const portfolioRows =
        portfolioResult.rows as
          | Array<{
              CASH_BALANCE: number;
            }>
          | undefined;

      if (
        !portfolioRows ||
        portfolioRows.length === 0
      ) {
        throw new NotFoundException(
          'Portfolio not found',
        );
      }

      const cash =
        Number(
          portfolioRows[0].CASH_BALANCE,
        );

      const total =
        quantity * price;

      if (total > cash) {
        throw new BadRequestException(
          'Insufficient virtual cash',
        );
      }

      const positionResult =
        await connection.execute(
          `
          SELECT
            QUANTITY,
            AVERAGE_PURCHASE_PRICE
          FROM INVEST_APP.POSITIONS
          WHERE PORTFOLIO_ID = :portfolioId
            AND SYMBOL = :symbol
          FOR UPDATE
          `,
          {
            portfolioId,
            symbol,
          },
          {
            outFormat:
              oracledb.OUT_FORMAT_OBJECT,
          },
        );

      const positionRows =
        positionResult.rows as
          | Array<{
              QUANTITY: number;
              AVERAGE_PURCHASE_PRICE: number;
            }>
          | undefined;

      let newQuantity = quantity;
      let newAveragePrice = price;

      if (
        positionRows &&
        positionRows.length > 0
      ) {
        const currentQuantity =
          Number(
            positionRows[0].QUANTITY,
          );

        const currentAveragePrice =
          Number(
            positionRows[0]
              .AVERAGE_PURCHASE_PRICE,
          );

        const currentCost =
          currentQuantity *
          currentAveragePrice;

        newQuantity =
          currentQuantity + quantity;

        newAveragePrice =
          (currentCost + total) /
          newQuantity;

        await connection.execute(
          `
          UPDATE INVEST_APP.POSITIONS
          SET
            QUANTITY = :newQuantity,
            AVERAGE_PURCHASE_PRICE =
              :newAveragePrice,
            UPDATED_AT = SYSTIMESTAMP
          WHERE PORTFOLIO_ID =
              :portfolioId
            AND SYMBOL = :symbol
          `,
          {
            newQuantity,
            newAveragePrice,
            portfolioId,
            symbol,
          },
        );
      } else {
        await connection.execute(
          `
          INSERT INTO INVEST_APP.POSITIONS (
            PORTFOLIO_ID,
            SYMBOL,
            QUANTITY,
            AVERAGE_PURCHASE_PRICE
          )
          VALUES (
            :portfolioId,
            :symbol,
            :quantity,
            :price
          )
          `,
          {
            portfolioId,
            symbol,
            quantity,
            price,
          },
        );
      }

      const remainingCash =
        cash - total;

      await connection.execute(
        `
        UPDATE INVEST_APP.PORTFOLIOS
        SET
          CASH_BALANCE = :remainingCash,
          UPDATED_AT = SYSTIMESTAMP
        WHERE PORTFOLIO_ID =
          :portfolioId
        `,
        {
          remainingCash,
          portfolioId,
        },
      );

      await connection.execute(
        `
        INSERT INTO INVEST_APP.TRADES (
          PORTFOLIO_ID,
          TRADE_TYPE,
          SYMBOL,
          QUANTITY,
          PRICE,
          TOTAL_AMOUNT
        )
        VALUES (
          :portfolioId,
          'BUY',
          :symbol,
          :quantity,
          :price,
          :total
        )
        `,
        {
          portfolioId,
          symbol,
          quantity,
          price,
          total,
        },
      );

      await connection.commit();

      return {
        success: true,
        symbol,
        quantity,
        price:
          Number(price.toFixed(2)),
        total:
          Number(total.toFixed(2)),
        remainingCash:
          Number(
            remainingCash.toFixed(2),
          ),
        positionQuantity:
          newQuantity,
        averagePurchasePrice:
          Number(
            newAveragePrice.toFixed(2),
          ),
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection.close();
    }
  }

  async sell(
    symbol: string,
    quantity: number,
    price: number,
  ) {
    if (!symbol || quantity <= 0 || price <= 0) {
      throw new BadRequestException(
        'Invalid trade data',
      );
    }

    const pool =
      await this.databaseService.getPool();

    const connection =
      await pool.getConnection();

    try {
      const portfolioId =
        await this.getPortfolioId(connection);

      const positionResult =
        await connection.execute(
          `
          SELECT
            QUANTITY,
            AVERAGE_PURCHASE_PRICE
          FROM INVEST_APP.POSITIONS
          WHERE PORTFOLIO_ID = :portfolioId
            AND SYMBOL = :symbol
          FOR UPDATE
          `,
          {
            portfolioId,
            symbol,
          },
          {
            outFormat:
              oracledb.OUT_FORMAT_OBJECT,
          },
        );

      const positionRows =
        positionResult.rows as
          | Array<{
              QUANTITY: number;
              AVERAGE_PURCHASE_PRICE: number;
            }>
          | undefined;

      if (
        !positionRows ||
        positionRows.length === 0
      ) {
        throw new BadRequestException(
          'Instrument is not in portfolio',
        );
      }

      const currentQuantity =
        Number(
          positionRows[0].QUANTITY,
        );

      const averagePurchasePrice =
        Number(
          positionRows[0]
            .AVERAGE_PURCHASE_PRICE,
        );

      if (quantity > currentQuantity) {
        throw new BadRequestException(
          'Insufficient position quantity',
        );
      }

      const total =
        quantity * price;

      const realizedProfitLoss =
        (price - averagePurchasePrice) *
        quantity;

      const remainingQuantity =
        currentQuantity - quantity;

      if (remainingQuantity === 0) {
        await connection.execute(
          `
          DELETE FROM INVEST_APP.POSITIONS
          WHERE PORTFOLIO_ID =
              :portfolioId
            AND SYMBOL = :symbol
          `,
          {
            portfolioId,
            symbol,
          },
        );
      } else {
        await connection.execute(
          `
          UPDATE INVEST_APP.POSITIONS
          SET
            QUANTITY =
              :remainingQuantity,
            UPDATED_AT =
              SYSTIMESTAMP
          WHERE PORTFOLIO_ID =
              :portfolioId
            AND SYMBOL = :symbol
          `,
          {
            remainingQuantity,
            portfolioId,
            symbol,
          },
        );
      }

      const portfolioResult =
        await connection.execute(
          `
          SELECT CASH_BALANCE
          FROM INVEST_APP.PORTFOLIOS
          WHERE PORTFOLIO_ID =
            :portfolioId
          FOR UPDATE
          `,
          {
            portfolioId,
          },
          {
            outFormat:
              oracledb.OUT_FORMAT_OBJECT,
          },
        );

      const portfolioRows =
        portfolioResult.rows as
          | Array<{
              CASH_BALANCE: number;
            }>
          | undefined;

      if (
        !portfolioRows ||
        portfolioRows.length === 0
      ) {
        throw new NotFoundException(
          'Portfolio not found',
        );
      }

      const currentCash =
        Number(
          portfolioRows[0].CASH_BALANCE,
        );

      const newCash =
        currentCash + total;

      await connection.execute(
        `
        UPDATE INVEST_APP.PORTFOLIOS
        SET
          CASH_BALANCE = :newCash,
          UPDATED_AT = SYSTIMESTAMP
        WHERE PORTFOLIO_ID =
          :portfolioId
        `,
        {
          newCash,
          portfolioId,
        },
      );

      await connection.execute(
        `
        INSERT INTO INVEST_APP.TRADES (
          PORTFOLIO_ID,
          TRADE_TYPE,
          SYMBOL,
          QUANTITY,
          PRICE,
          TOTAL_AMOUNT,
          REALIZED_PL
        )
        VALUES (
          :portfolioId,
          'SELL',
          :symbol,
          :quantity,
          :price,
          :total,
          :realizedProfitLoss
        )
        `,
        {
          portfolioId,
          symbol,
          quantity,
          price,
          total,
          realizedProfitLoss,
        },
      );

      await connection.commit();

      return {
        success: true,
        symbol,
        quantity,
        price:
          Number(price.toFixed(2)),
        total:
          Number(total.toFixed(2)),
        realizedProfitLoss:
          Number(
            realizedProfitLoss.toFixed(2),
          ),
        remainingCash:
          Number(newCash.toFixed(2)),
        remainingQuantity,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection.close();
    }
  }

  async getHistory() {
    const pool =
      await this.databaseService.getPool();

    const connection =
      await pool.getConnection();

    try {
      const portfolioId =
        await this.getPortfolioId(connection);

      const result =
        await connection.execute(
          `
          SELECT
            TRADE_ID AS "id",
            TRADE_TYPE AS "type",
            SYMBOL AS "symbol",
            QUANTITY AS "quantity",
            PRICE AS "price",
            TOTAL_AMOUNT AS "total",
            REALIZED_PL AS "realizedProfitLoss",
            CREATED_AT AS "createdAt"
          FROM INVEST_APP.TRADES
          WHERE PORTFOLIO_ID =
            :portfolioId
          ORDER BY CREATED_AT DESC
          `,
          {
            portfolioId,
          },
          {
            outFormat:
              oracledb.OUT_FORMAT_OBJECT,
          },
        );

      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async getPortfolio(
    prices: InstrumentPriceMap,
  ) {
    const pool =
      await this.databaseService.getPool();

    const connection =
      await pool.getConnection();

    try {
      const portfolioId =
        await this.getPortfolioId(connection);

      const portfolioResult =
        await connection.execute(
          `
          SELECT CASH_BALANCE
          FROM INVEST_APP.PORTFOLIOS
          WHERE PORTFOLIO_ID =
            :portfolioId
          `,
          {
            portfolioId,
          },
          {
            outFormat:
              oracledb.OUT_FORMAT_OBJECT,
          },
        );

      const portfolioRows =
        portfolioResult.rows as
          | Array<{
              CASH_BALANCE: number;
            }>
          | undefined;

      if (
        !portfolioRows ||
        portfolioRows.length === 0
      ) {
        throw new NotFoundException(
          'Portfolio not found',
        );
      }

      const cash =
        Number(
          portfolioRows[0].CASH_BALANCE,
        );

      const positionsResult =
        await connection.execute(
          `
          SELECT
            SYMBOL,
            QUANTITY,
            AVERAGE_PURCHASE_PRICE
          FROM INVEST_APP.POSITIONS
          WHERE PORTFOLIO_ID =
            :portfolioId
          ORDER BY SYMBOL
          `,
          {
            portfolioId,
          },
          {
            outFormat:
              oracledb.OUT_FORMAT_OBJECT,
          },
        );

      const rows =
        (positionsResult.rows ?? []) as Array<{
          SYMBOL: string;
          QUANTITY: number;
          AVERAGE_PURCHASE_PRICE: number;
        }>;

      const positions =
        rows.map((row) => {
          const symbol = row.SYMBOL;

          const quantity =
            Number(row.QUANTITY);

          const currentPrice =
            prices[symbol] ?? 0;

          const averagePurchasePrice =
            Number(
              row.AVERAGE_PURCHASE_PRICE,
            );

          const marketValue =
            quantity *
            currentPrice;

          const investedCost =
            quantity *
            averagePurchasePrice;

          const profitLoss =
            marketValue -
            investedCost;

          const profitLossPercent =
            investedCost > 0
              ? (
                  profitLoss /
                  investedCost
                ) * 100
              : 0;

          return {
            symbol,
            quantity,

            currentPrice:
              Number(
                currentPrice.toFixed(2),
              ),

            averagePurchasePrice:
              Number(
                averagePurchasePrice.toFixed(
                  2,
                ),
              ),

            marketValue:
              Number(
                marketValue.toFixed(2),
              ),

            investedCost:
              Number(
                investedCost.toFixed(2),
              ),

            profitLoss:
              Number(
                profitLoss.toFixed(2),
              ),

            profitLossPercent:
              Number(
                profitLossPercent.toFixed(
                  2,
                ),
              ),
          };
        });

      const investedValue =
        positions.reduce(
          (sum, position) =>
            sum +
            position.marketValue,
          0,
        );

      const totalCost =
        positions.reduce(
          (sum, position) =>
            sum +
            position.investedCost,
          0,
        );

      const totalProfitLoss =
        investedValue -
        totalCost;

      const totalProfitLossPercent =
        totalCost > 0
          ? (
              totalProfitLoss /
              totalCost
            ) * 100
          : 0;

      const positionsWithConcentration =
        positions.map((position) => {
          const concentrationPercent =
            investedValue > 0
              ? (
                  position.marketValue /
                  investedValue
                ) * 100
              : 0;

          return {
            ...position,

            concentrationPercent:
              Number(
                concentrationPercent.toFixed(
                  2,
                ),
              ),
          };
        });

      const highestConcentration =
        positionsWithConcentration.reduce(
          (highest, position) =>
            Math.max(
              highest,
              position.concentrationPercent,
            ),
          0,
        );

      const riskLevel =
        highestConcentration > 70
          ? 'HIGH'
          : 'NORMAL';

      return {
        cash:
          Number(cash.toFixed(2)),

        investedValue:
          Number(
            investedValue.toFixed(2),
          ),

        totalValue:
          Number(
            (
              cash +
              investedValue
            ).toFixed(2),
          ),

        totalProfitLoss:
          Number(
            totalProfitLoss.toFixed(2),
          ),

        totalProfitLossPercent:
          Number(
            totalProfitLossPercent.toFixed(
              2,
            ),
          ),

        highestConcentration:
          Number(
            highestConcentration.toFixed(
              2,
            ),
          ),

        riskLevel,

        positions:
          positionsWithConcentration,
      };
    } finally {
      await connection.close();
    }
  }
}