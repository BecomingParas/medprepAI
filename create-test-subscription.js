/**
 * Quick script to create a test subscription
 * Run: node create-test-subscription.js
 */

import { prisma } from './libs/database/src/lib/prisma.js';

async function createTestSubscription() {
  try {
    console.log('🚀 Creating test subscription...\n');

    const userId = 'test-user-123';
    const subscriptionId = '550e8400-e29b-41d4-a716-446655440000';

    // Check if user exists, if not create one
    let user = await prisma.user.findUnique({ where: { id: userId } });
    
    if (!user) {
      console.log('📝 Creating test user...');
      user = await prisma.user.create({
        data: {
          id: userId,
          email: 'test@medprep.com',
          name: 'Test User',
        }
      });
      console.log('✅ User created:', user.email);
    } else {
      console.log('✅ User exists:', user.email);
    }

    // Check if subscription exists
    let subscription = await prisma.subscription.findUnique({ 
      where: { id: subscriptionId } 
    });

    if (subscription) {
      console.log('⚠️  Subscription already exists!');
      console.log('   ID:', subscription.id);
      console.log('   Plan:', subscription.plan);
      console.log('   Status:', subscription.status);
      return subscription;
    }

    // Create subscription
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1); // 1 month from now

    subscription = await prisma.subscription.create({
      data: {
        id: subscriptionId,
        userId: userId,
        plan: 'BASIC',
        status: 'PENDING',
        startDate: startDate,
        endDate: endDate,
      }
    });

    console.log('\n✅ Test subscription created successfully!');
    console.log('   ID:', subscription.id);
    console.log('   User:', userId);
    console.log('   Plan:', subscription.plan);
    console.log('   Status:', subscription.status);
    console.log('   Valid until:', endDate.toLocaleDateString());
    
    console.log('\n🧪 Test payment with:');
    console.log('   curl -X POST "http://localhost:3333/api/payments/initiate?userId=test-user-123" \\');
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -d \'{"subscriptionId":"550e8400-e29b-41d4-a716-446655440000","amount":499,"method":"ESEWA"}\'');
    
    console.log('\n🌐 Or visit:');
    console.log('   http://localhost:3000/payment?subscription=550e8400-e29b-41d4-a716-446655440000&amount=499&plan=BASIC&userId=test-user-123');

    return subscription;
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createTestSubscription()
  .then(() => {
    console.log('\n✨ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Failed:', error);
    process.exit(1);
  });
