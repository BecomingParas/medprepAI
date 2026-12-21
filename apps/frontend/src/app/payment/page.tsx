'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shield, CreditCard, Wallet, ArrowLeft } from 'lucide-react';

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  // Get subscription details from query params
  const subscriptionId = searchParams.get('subscription');
  const amount = searchParams.get('amount');
  const plan = searchParams.get('plan');

  useEffect(() => {
    setMounted(true);
    // Check if subscription details are present
    if (!subscriptionId || !amount) {
      router.push('/pricing');
    }
  }, [subscriptionId, amount, router]);

  const initiatePayment = async (method: 'ESEWA' | 'KHALTI') => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        'http://localhost:3333/api/payments/initiate',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // Important: Include cookies for authentication
          body: JSON.stringify({
            subscriptionId,
            amount: parseFloat(amount || '0'),
            method,
          }),
        },
      );

      if (response.status === 401) {
        // Not authenticated, redirect to login
        router.push(`/auth/sign-in?redirect=/payment?subscription=${subscriptionId}&amount=${amount}&plan=${plan}`);
        return;
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to initiate payment');
      }

      const data = await response.json();

      if (method === 'ESEWA') {
        // Create form and submit to eSewa
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = data.paymentUrl;

        Object.keys(data.formData).forEach((key) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = data.formData[key];
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (!mounted) {
    return null; // Prevent hydration mismatch
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
      <div className="mx-auto max-w-3xl px-4">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-gray-600 transition-colors hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5" />
          Go back
        </button>

        {/* Main Card */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
            <h1 className="text-3xl font-bold">Complete Your Payment</h1>
            <p className="mt-2 text-blue-100">
              You're one step away from starting your preparation
            </p>
          </div>

          {/* Content */}
          <div className="p-8">
            {/* Order Summary */}
            <div className="rounded-xl border-2 border-blue-100 bg-blue-50 p-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Order Summary
              </h2>
              <div className="mt-4 flex items-center justify-between border-b border-blue-200 pb-4">
                <div>
                  <p className="text-sm text-gray-600">Subscription Plan</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {plan?.replace('_', ' ') || 'Premium'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Amount</p>
                  <p className="mt-1 text-3xl font-bold text-green-600">
                    NPR {amount}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <Shield className="h-4 w-4 text-green-600" />
                <span>Secure payment • Instant activation</span>
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-lg border-2 border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-3">
                  <svg
                    className="h-5 w-5 flex-shrink-0 text-red-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="font-semibold text-red-800">Payment Error</p>
                    <p className="mt-1 text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Methods */}
            <div className="mt-8">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                <CreditCard className="h-5 w-5" />
                Select Payment Method
              </h2>

              <div className="mt-6 space-y-4">
                {/* eSewa Button */}
                <button
                  onClick={() => initiatePayment('ESEWA')}
                  disabled={loading}
                  className="group relative w-full overflow-hidden rounded-xl border-2 border-green-500 bg-white p-6 transition-all hover:border-green-600 hover:shadow-lg disabled:opacity-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-green-600 shadow-md">
                        <Wallet className="h-8 w-8 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="text-xl font-bold text-gray-900">
                          eSewa
                        </p>
                        <p className="mt-1 text-sm text-gray-600">
                          Pay securely with your eSewa wallet
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                            Instant
                          </span>
                          <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                            Secure
                          </span>
                        </div>
                      </div>
                    </div>
                    {loading ? (
                      <svg
                        className="h-8 w-8 animate-spin text-green-600"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="h-6 w-6 text-gray-400 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    )}
                  </div>
                </button>

                {/* Khalti Button (Coming Soon) */}
                <div className="relative">
                  <button
                    disabled
                    className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 p-6 opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-purple-600 shadow-md">
                          <Wallet className="h-8 w-8 text-white" />
                        </div>
                        <div className="text-left">
                          <p className="text-xl font-bold text-gray-900">
                            Khalti
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            Coming soon
                          </p>
                        </div>
                      </div>
                    </div>
                  </button>
                  <div className="absolute right-4 top-4 rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                    Soon
                  </div>
                </div>
              </div>
            </div>

            {/* Security Info */}
            <div className="mt-8 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 p-6">
              <div className="flex items-start gap-4">
                <Shield className="h-6 w-6 flex-shrink-0 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-900">
                    Your payment is secure
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    We use industry-standard encryption to protect your data.
                    Your payment details are processed securely through Nepal's
                    trusted payment gateways. We never store your payment
                    information.
                  </p>
                </div>
              </div>
            </div>

            {/* Benefits Reminder */}
            <div className="mt-8 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6">
              <p className="font-semibold text-gray-900">
                What you'll get immediately:
              </p>
              <ul className="mt-3 space-y-2">
                {[
                  'Instant access to all features',
                  'Unlimited MCQ practice questions',
                  'Full course library access',
                  'Mock exam simulations',
                  'AI-powered study assistant',
                  'Progress tracking dashboard',
                ].map((benefit, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm">
                    <svg
                      className="h-4 w-4 text-green-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            Need help?{' '}
            <a href="/contact" className="text-blue-600 hover:underline">
              Contact support
            </a>
          </p>
          <p className="mt-2">
            By proceeding, you agree to our{' '}
            <a href="/terms" className="text-blue-600 hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="text-blue-600 hover:underline">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
