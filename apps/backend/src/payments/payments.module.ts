import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '@sass-project/database';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { EsewaService } from './providers/esewa/esewa.service';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
  ],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    EsewaService,
  ],
  exports: [PaymentsService, EsewaService],
})
export class PaymentsModule {}
