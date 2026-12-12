import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Param,
  UseGuards,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

// You'll need to import your auth guard
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
// import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  /**
   * POST /payments/initiate
   * Initiate a payment
   */
  @Post('initiate')
  // @UseGuards(JwtAuthGuard)
  async initiatePayment(
    // @CurrentUser() user: any,
    @Body() dto: InitiatePaymentDto,
  ) {
    // For now, hardcode userId - replace with actual user from JWT
    const userId = 'your-user-id'; // TODO: Get from @CurrentUser() decorator
    
    return this.paymentsService.initiatePayment(userId, dto);
  }

  /**
   * GET /payments/verify?transaction_uuid=xxx&ref_id=xxx...
   * Verify payment (eSewa callback)
   */
  @Get('verify')
  async verifyPayment(@Query() dto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(dto);
  }

  /**
   * GET /payments/:id
   * Get payment details
   */
  @Get(':id')
  // @UseGuards(JwtAuthGuard)
  async getPayment(
    // @CurrentUser() user: any,
    @Param('id') paymentId: string,
  ) {
    const userId = 'your-user-id'; // TODO: Get from @CurrentUser() decorator
    
    return this.paymentsService.getPayment(paymentId, userId);
  }

  /**
   * GET /payments
   * Get payment history
   */
  @Get()
  // @UseGuards(JwtAuthGuard)
  async getPaymentHistory(
    // @CurrentUser() user: any,
  ) {
    const userId = 'your-user-id'; // TODO: Get from @CurrentUser() decorator
    
    return this.paymentsService.getPaymentHistory(userId);
  }
}
