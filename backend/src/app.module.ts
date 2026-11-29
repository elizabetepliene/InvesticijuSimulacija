import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { InstrumentsModule } from './instruments/instruments.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    InstrumentsModule,
  ],
})
export class AppModule {}