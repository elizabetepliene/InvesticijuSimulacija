import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import oracledb from 'oracledb';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private pool?: oracledb.Pool;

  constructor(
    private readonly configService: ConfigService,
  ) {}

  async getPool() {
    if (this.pool) {
      return this.pool;
    }

    const walletLocation =
      this.configService.get<string>(
        'ORACLE_WALLET_LOCATION',
      );

    this.pool = await oracledb.createPool({
      user: this.configService.get<string>(
        'ORACLE_USER',
      ),

      password: this.configService.get<string>(
        'ORACLE_PASSWORD',
      ),

      connectString:
        this.configService.get<string>(
          'ORACLE_CONNECT_STRING',
        ),

      configDir: walletLocation,

      walletLocation,

      walletPassword:
        this.configService.get<string>(
          'ORACLE_WALLET_PASSWORD',
        ),

      poolMin: 1,
      poolMax: 4,
      poolIncrement: 1,
    });

    return this.pool;
  }

  async ping() {
    const pool = await this.getPool();
    const connection = await pool.getConnection();

    try {
      const result = await connection.execute(
        `
        SELECT
          USER AS DB_USER,
          SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME
        FROM DUAL
        `,
        [],
        {
          outFormat: oracledb.OUT_FORMAT_OBJECT,
        },
      );

      return result.rows;
    } finally {
      await connection.close();
    }
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.close(0);
    }
  }
}