import {
  getCachedInstrument,
  getDatabase,
  initializeDatabase,
} from './database';

/* =========================================================
   TYPES
   ========================================================= */

export type LocalBuyResult = {
  success: boolean;
  symbol: string;
  quantity: number;
  price: number;
  total: number;
  remainingCash: number;
  positionQuantity: number;
  averagePurchasePrice: number;
  priceSource: 'CACHE';
};

export type LocalSellResult = {
  success: boolean;
  symbol: string;
  quantity: number;
  price: number;
  total: number;
  realizedProfitLoss: number;
  remainingCash: number;
  remainingQuantity: number;
  priceSource: 'CACHE';
};


/* =========================================================
   BUY
   ========================================================= */

export async function buyLocalInstrument(
  symbol: string,
  quantity: number,
): Promise<LocalBuyResult> {
  await initializeDatabase();

  if (
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    throw new Error(
      'Daudzumam jābūt lielākam par 0.',
    );
  }

  const instrument =
    await getCachedInstrument(symbol);

  if (!instrument) {
    throw new Error(
      'Nav pieejama saglabāta tirgus cena.',
    );
  }

  const price = instrument.price;

  const total =
    price * quantity;

  const db =
    await getDatabase();

  let result:
    LocalBuyResult | null = null;

  await db.withTransactionAsync(
    async () => {
      const portfolio =
        await db.getFirstAsync<{
          cash_balance: number;
        }>(
          `
          SELECT
            cash_balance
          FROM portfolio
          WHERE id = 1
          `,
        );

      if (!portfolio) {
        throw new Error(
          'Lokālais portfolio nav atrasts.',
        );
      }

      const cashBalance =
        Number(
          portfolio.cash_balance,
        );

      if (total > cashBalance) {
        throw new Error(
          'Nepietiek virtuālās naudas.',
        );
      }

      const existingPosition =
        await db.getFirstAsync<{
          symbol: string;
          quantity: number;
          average_purchase_price: number;
        }>(
          `
          SELECT
            symbol,
            quantity,
            average_purchase_price
          FROM positions
          WHERE symbol = ?
          `,
          symbol,
        );

      let newQuantity:
        number;

      let newAveragePrice:
        number;

      if (existingPosition) {
        const oldQuantity =
          Number(
            existingPosition.quantity,
          );

        const oldAveragePrice =
          Number(
            existingPosition
              .average_purchase_price,
          );

        newQuantity =
          oldQuantity + quantity;

        newAveragePrice =
          (
            oldQuantity *
              oldAveragePrice +
            quantity * price
          ) / newQuantity;

        await db.runAsync(
          `
          UPDATE positions
          SET
            quantity = ?,
            average_purchase_price = ?
          WHERE symbol = ?
          `,
          newQuantity,
          newAveragePrice,
          symbol,
        );
      } else {
        newQuantity =
          quantity;

        newAveragePrice =
          price;

        await db.runAsync(
          `
          INSERT INTO positions (
            symbol,
            quantity,
            average_purchase_price
          )
          VALUES (?, ?, ?)
          `,
          symbol,
          quantity,
          price,
        );
      }

      const remainingCash =
        cashBalance - total;

      await db.runAsync(
        `
        UPDATE portfolio
        SET cash_balance = ?
        WHERE id = 1
        `,
        remainingCash,
      );

      const createdAt =
        new Date().toISOString();

      await db.runAsync(
        `
        INSERT INTO trades (
          type,
          symbol,
          quantity,
          price,
          total,
          realized_profit_loss,
          created_at
        )
        VALUES (
          'BUY',
          ?,
          ?,
          ?,
          ?,
          NULL,
          ?
        )
        `,
        symbol,
        quantity,
        price,
        total,
        createdAt,
      );

      result = {
        success: true,
        symbol,
        quantity,
        price,
        total,
        remainingCash,
        positionQuantity:
          newQuantity,
        averagePurchasePrice:
          newAveragePrice,
        priceSource: 'CACHE',
      };
    },
  );

  if (!result) {
    throw new Error(
      'Pirkumu neizdevās saglabāt.',
    );
  }

  return result;
}


/* =========================================================
   SELL
   ========================================================= */

export async function sellLocalInstrument(
  symbol: string,
  quantity: number,
): Promise<LocalSellResult> {
  await initializeDatabase();

  if (
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    throw new Error(
      'Daudzumam jābūt lielākam par 0.',
    );
  }

  const instrument =
    await getCachedInstrument(symbol);

  if (!instrument) {
    throw new Error(
      'Nav pieejama saglabāta tirgus cena.',
    );
  }

  const price =
    instrument.price;

  const db =
    await getDatabase();

  let result:
    LocalSellResult | null = null;

  await db.withTransactionAsync(
    async () => {
      const portfolio =
        await db.getFirstAsync<{
          cash_balance: number;
        }>(
          `
          SELECT
            cash_balance
          FROM portfolio
          WHERE id = 1
          `,
        );

      if (!portfolio) {
        throw new Error(
          'Lokālais portfolio nav atrasts.',
        );
      }

      const position =
        await db.getFirstAsync<{
          quantity: number;
          average_purchase_price: number;
        }>(
          `
          SELECT
            quantity,
            average_purchase_price
          FROM positions
          WHERE symbol = ?
          `,
          symbol,
        );

      if (!position) {
        throw new Error(
          'Šis instruments nav tavā portfelī.',
        );
      }

      const ownedQuantity =
        Number(
          position.quantity,
        );

      const averagePurchasePrice =
        Number(
          position
            .average_purchase_price,
        );

      if (
        quantity >
        ownedQuantity
      ) {
        throw new Error(
          'Nevar pārdot vairāk vienību nekā ir portfelī.',
        );
      }

      const total =
        price * quantity;

      const realizedProfitLoss =
        (
          price -
          averagePurchasePrice
        ) * quantity;

      const remainingQuantity =
        ownedQuantity -
        quantity;

      if (
        remainingQuantity === 0
      ) {
        await db.runAsync(
          `
          DELETE FROM positions
          WHERE symbol = ?
          `,
          symbol,
        );
      } else {
        await db.runAsync(
          `
          UPDATE positions
          SET quantity = ?
          WHERE symbol = ?
          `,
          remainingQuantity,
          symbol,
        );
      }

      const cashBalance =
        Number(
          portfolio.cash_balance,
        );

      const remainingCash =
        cashBalance + total;

      await db.runAsync(
        `
        UPDATE portfolio
        SET cash_balance = ?
        WHERE id = 1
        `,
        remainingCash,
      );

      const createdAt =
        new Date().toISOString();

      await db.runAsync(
        `
        INSERT INTO trades (
          type,
          symbol,
          quantity,
          price,
          total,
          realized_profit_loss,
          created_at
        )
        VALUES (
          'SELL',
          ?,
          ?,
          ?,
          ?,
          ?,
          ?
        )
        `,
        symbol,
        quantity,
        price,
        total,
        realizedProfitLoss,
        createdAt,
      );

      result = {
        success: true,
        symbol,
        quantity,
        price,
        total,
        realizedProfitLoss,
        remainingCash,
        remainingQuantity,
        priceSource: 'CACHE',
      };
    },
  );

  if (!result) {
    throw new Error(
      'Pārdošanu neizdevās saglabāt.',
    );
  }

  return result;
}