import * as SQLite from 'expo-sqlite';

/* =========================================================
   TYPES
   ========================================================= */

export type CachedInstrument = {
  symbol: string;
  name: string;
  type: 'STOCK' | 'ETF';
  price: number;
  changePercent: number;
  updatedAt: string;
};

export type LocalPortfolio = {
  cashBalance: number;
};

export type LocalPosition = {
  symbol: string;
  quantity: number;
  averagePurchasePrice: number;
};

export type LocalTrade = {
  id: number;
  type: 'BUY' | 'SELL';
  symbol: string;
  quantity: number;
  price: number;
  total: number;
  realizedProfitLoss?: number;
  createdAt: string;
};


/* =========================================================
   DATABASE CONNECTION
   ========================================================= */

let databasePromise:
  Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase():
  Promise<SQLite.SQLiteDatabase> {

  if (!databasePromise) {
    databasePromise =
      SQLite.openDatabaseAsync(
        'investment-simulator.db',
      );
  }

  return databasePromise;
}


/* =========================================================
   DATABASE INITIALIZATION
   ========================================================= */

export async function initializeDatabase():
  Promise<void> {

  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS market_cache (
      symbol TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      price REAL NOT NULL,
      change_percent REAL NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS portfolio (
      id INTEGER PRIMARY KEY NOT NULL,
      cash_balance REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS positions (
      symbol TEXT PRIMARY KEY NOT NULL,
      quantity REAL NOT NULL,
      average_purchase_price REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL
        CHECK (type IN ('BUY', 'SELL')),
      symbol TEXT NOT NULL,
      quantity REAL NOT NULL,
      price REAL NOT NULL,
      total REAL NOT NULL,
      realized_profit_loss REAL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
  lesson_id TEXT PRIMARY KEY NOT NULL,
  completed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portfolio_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  total_value REAL NOT NULL,
  cash_balance REAL NOT NULL,
  invested_value REAL NOT NULL,
  created_at TEXT NOT NULL
);

  `);

  /*
   * Šai lietotnei ir viens lokālais portfolio.
   * Ja tā vēl nav, izveidojam to ar
   * 10 000 € virtuālo sākuma kapitālu.
   */
  await db.runAsync(
    `
    INSERT OR IGNORE INTO portfolio (
      id,
      cash_balance
    )
    VALUES (1, ?)
    `,
    10000,
  );

  console.log(
    'SQLite database initialized',
  );
}


/* =========================================================
   MARKET CACHE
   ========================================================= */

export async function saveInstrumentCache(
  instruments: CachedInstrument[],
): Promise<void> {

  const db = await getDatabase();

  await db.withTransactionAsync(
    async () => {

      for (
        const instrument
        of instruments
      ) {

        await db.runAsync(
          `
          INSERT INTO market_cache (
            symbol,
            name,
            type,
            price,
            change_percent,
            updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?)

          ON CONFLICT(symbol)
          DO UPDATE SET
            name = excluded.name,
            type = excluded.type,
            price = excluded.price,
            change_percent =
              excluded.change_percent,
            updated_at =
              excluded.updated_at
          `,
          instrument.symbol,
          instrument.name,
          instrument.type,
          instrument.price,
          instrument.changePercent,
          instrument.updatedAt,
        );
      }
    },
  );

  console.log(
    'SQLite cache saglabāti instrumenti:',
    instruments.length,
  );
}


export async function getCachedInstruments():
  Promise<CachedInstrument[]> {

  const db = await getDatabase();

  const rows =
    await db.getAllAsync<{
      symbol: string;
      name: string;
      type: string;
      price: number;
      change_percent: number;
      updated_at: string;
    }>(
      `
      SELECT
        symbol,
        name,
        type,
        price,
        change_percent,
        updated_at
      FROM market_cache
      ORDER BY symbol
      `,
    );

  console.log(
    'SQLite cache nolasītas rindas:',
    rows.length,
  );

  return rows.map(
    (row) => ({
      symbol: row.symbol,

      name: row.name,

      type:
        row.type === 'ETF'
          ? 'ETF'
          : 'STOCK',

      price:
        Number(row.price),

      changePercent:
        Number(
          row.change_percent,
        ),

      updatedAt:
        row.updated_at,
    }),
  );
}


export async function getCachedInstrument(
  symbol: string,
): Promise<CachedInstrument | null> {

  const db = await getDatabase();

  const row =
    await db.getFirstAsync<{
      symbol: string;
      name: string;
      type: string;
      price: number;
      change_percent: number;
      updated_at: string;
    }>(
      `
      SELECT
        symbol,
        name,
        type,
        price,
        change_percent,
        updated_at
      FROM market_cache
      WHERE symbol = ?
      `,
      symbol,
    );

  if (!row) {
    return null;
  }

  return {
    symbol:
      row.symbol,

    name:
      row.name,

    type:
      row.type === 'ETF'
        ? 'ETF'
        : 'STOCK',

    price:
      Number(row.price),

    changePercent:
      Number(
        row.change_percent,
      ),

    updatedAt:
      row.updated_at,
  };
}


export async function clearMarketCache():
  Promise<void> {

  const db = await getDatabase();

  await db.runAsync(
    `
    DELETE FROM market_cache
    `,
  );

  console.log(
    'SQLite market cache notīrīts',
  );
}


/* =========================================================
   PORTFOLIO
   ========================================================= */

export async function getLocalPortfolio():
  Promise<LocalPortfolio> {

  await initializeDatabase();

  const db = await getDatabase();

  const row =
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

  if (!row) {
    throw new Error(
      'Lokālais portfolio nav atrasts.',
    );
  }

  return {
    cashBalance:
      Number(row.cash_balance),
  };
}


export async function updateLocalCashBalance(
  cashBalance: number,
): Promise<void> {

  const db = await getDatabase();

  await db.runAsync(
    `
    UPDATE portfolio
    SET cash_balance = ?
    WHERE id = 1
    `,
    cashBalance,
  );
}


/* =========================================================
   POSITIONS
   ========================================================= */

export async function getLocalPositions():
  Promise<LocalPosition[]> {

  await initializeDatabase();

  const db = await getDatabase();

  const rows =
    await db.getAllAsync<{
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
      ORDER BY symbol
      `,
    );

  return rows.map(
    (row) => ({
      symbol:
        row.symbol,

      quantity:
        Number(row.quantity),

      averagePurchasePrice:
        Number(
          row.average_purchase_price,
        ),
    }),
  );
}


export async function getLocalPosition(
  symbol: string,
): Promise<LocalPosition | null> {

  await initializeDatabase();

  const db = await getDatabase();

  const row =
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

  if (!row) {
    return null;
  }

  return {
    symbol:
      row.symbol,

    quantity:
      Number(row.quantity),

    averagePurchasePrice:
      Number(
        row.average_purchase_price,
      ),
  };
}


/* =========================================================
   TRADE HISTORY
   ========================================================= */

export async function getLocalTrades():
  Promise<LocalTrade[]> {

  await initializeDatabase();

  const db = await getDatabase();

  const rows =
    await db.getAllAsync<{
      id: number;
      type: string;
      symbol: string;
      quantity: number;
      price: number;
      total: number;
      realized_profit_loss:
        number | null;
      created_at: string;
    }>(
      `
      SELECT
        id,
        type,
        symbol,
        quantity,
        price,
        total,
        realized_profit_loss,
        created_at
      FROM trades
      ORDER BY id DESC
      `,
    );

  return rows.map(
    (row) => ({
      id:
        Number(row.id),

      type:
        row.type === 'SELL'
          ? 'SELL'
          : 'BUY',

      symbol:
        row.symbol,

      quantity:
        Number(row.quantity),

      price:
        Number(row.price),

      total:
        Number(row.total),

      realizedProfitLoss:
        row.realized_profit_loss ===
        null
          ? undefined
          : Number(
              row.realized_profit_loss,
            ),

      createdAt:
        row.created_at,
    }),
  );
}


/* =========================================================
   DEVELOPMENT / RESET
   ========================================================= */

export async function resetLocalPortfolio():
  Promise<void> {

  await initializeDatabase();

  const db = await getDatabase();

  await db.withTransactionAsync(
    async () => {

      await db.runAsync(
        `
        DELETE FROM trades
        `,
      );

      await db.runAsync(
        `
        DELETE FROM positions
        `,
      );

      await db.runAsync(
        `
        UPDATE portfolio
        SET cash_balance = 10000
        WHERE id = 1
        `,
      );
    },
  );

  console.log(
    'Lokālais portfolio atiestatīts uz 10 000 €',
  );
}

export async function markLessonCompleted(
  lessonId: string,
): Promise<void> {
  await initializeDatabase();

  const db = await getDatabase();

  await db.runAsync(
    `
    INSERT INTO lesson_progress (
      lesson_id,
      completed_at
    )
    VALUES (?, ?)

    ON CONFLICT(lesson_id)
    DO UPDATE SET
      completed_at = excluded.completed_at
    `,
    lessonId,
    new Date().toISOString(),
  );
}

export async function getCompletedLessonIds():
  Promise<string[]> {
  await initializeDatabase();

  const db = await getDatabase();

  const rows =
    await db.getAllAsync<{
      lesson_id: string;
    }>(
      `
      SELECT lesson_id
      FROM lesson_progress
      ORDER BY completed_at
      `,
    );

  return rows.map(
    (row) => row.lesson_id,
  );
}

export async function isLessonCompleted(
  lessonId: string,
): Promise<boolean> {
  await initializeDatabase();

  const db = await getDatabase();

  const row =
    await db.getFirstAsync<{
      lesson_id: string;
    }>(
      `
      SELECT lesson_id
      FROM lesson_progress
      WHERE lesson_id = ?
      `,
      lessonId,
    );

  return Boolean(row);
}

export type PortfolioSnapshot = {
  id: number;
  totalValue: number;
  cashBalance: number;
  investedValue: number;
  createdAt: string;
};

export async function savePortfolioSnapshot(
  totalValue: number,
  cashBalance: number,
  investedValue: number,
): Promise<void> {
  await initializeDatabase();

  const db = await getDatabase();

  /*
   * Negribam veidot jaunu punktu katru reizi,
   * kad lietotājs pāris sekunžu laikā atver
   * Portfolio.
   *
   * Pārbaudām pēdējo snapshot.
   */
  const lastSnapshot =
    await db.getFirstAsync<{
      created_at: string;
    }>(
      `
      SELECT created_at
      FROM portfolio_snapshots
      ORDER BY id DESC
      LIMIT 1
      `,
    );

  if (lastSnapshot) {
    const lastTime =
      new Date(
        lastSnapshot.created_at,
      ).getTime();

    const now =
      Date.now();

    const fiveMinutes =
      5 * 60 * 1000;

    if (
      now - lastTime <
      fiveMinutes
    ) {
      return;
    }
  }

  await db.runAsync(
    `
    INSERT INTO portfolio_snapshots (
      total_value,
      cash_balance,
      invested_value,
      created_at
    )
    VALUES (?, ?, ?, ?)
    `,
    totalValue,
    cashBalance,
    investedValue,
    new Date().toISOString(),
  );
}

export async function getPortfolioSnapshots():
  Promise<PortfolioSnapshot[]> {
  await initializeDatabase();

  const db = await getDatabase();

  const rows =
    await db.getAllAsync<{
      id: number;
      total_value: number;
      cash_balance: number;
      invested_value: number;
      created_at: string;
    }>(
      `
      SELECT
        id,
        total_value,
        cash_balance,
        invested_value,
        created_at
      FROM portfolio_snapshots
      ORDER BY created_at ASC
      `,
    );

  return rows.map(
    (row) => ({
      id:
        Number(row.id),

      totalValue:
        Number(
          row.total_value,
        ),

      cashBalance:
        Number(
          row.cash_balance,
        ),

      investedValue:
        Number(
          row.invested_value,
        ),

      createdAt:
        row.created_at,
    }),
  );
}

export async function clearPortfolioSnapshots():
  Promise<void> {
  await initializeDatabase();

  const db =
    await getDatabase();

  await db.runAsync(
    `
    DELETE FROM portfolio_snapshots
    `,
  );
}