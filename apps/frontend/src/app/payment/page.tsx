'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get subscription details from query params
  const subscriptionId = searchParams.get('subscription');
  const amount = searchParams.get('amount');
  const plan = searchParams.get('plan');

  const initiatePayment = async (method: 'ESEWA' | 'KHALTI') => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/payments/initiate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // Add your auth token here
            // 'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            subscriptionId,
            amount: parseFloat(amount || '0'),
            method,
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to initiate payment');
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

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-2xl px-4">
        <div className="rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="text-3xl font-bold">Complete Payment</h1>

          <div className="mt-6 rounded-lg border bg-gray-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Plan</p>
                <p className="text-xl font-semibold">{plan || 'Premium'}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Amount</p>
                <p className="text-2xl font-bold text-green-600">
                  NPR {amount || '0'}
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-4 text-red-800">
              {error}
            </div>
          )}

          <div className="mt-8 space-y-4">
            <h2 className="text-lg font-semibold">Select Payment Method</h2>

            {/* eSewa Button */}
            <button
              onClick={() => initiatePayment('ESEWA')}
              disabled={loading}
              className="flex w-full items-center justify-between rounded-xl border-2 border-green-600 bg-white p-6 transition-all hover:bg-green-50 disabled:opacity-50"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-green-600">
                  <span className="text-2xl font-bold text-white">e</span>
                </div>
                <div className="text-left">
                  <p className="text-lg font-semibold">eSewa</p>
                  <p className="text-sm text-gray-600">
                    Pay with eSewa wallet
                  </p>
                </div>
              </div>
              <svg
                className="h-6 w-6 text-gray-400"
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
            </button>

            {/* Khalti Button */}
            <button
              onClick={() => initiatePayment('KHALTI')}
              disabled={loading}
              className="flex w-full items-center justify-between rounded-xl border-2 border-purple-600 bg-white p-6 opacity-50 transition-all hover:bg-purple-50 disabled:opacity-30"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-purple-600">
                  <span className="text-2xl font-bold text-white">K</span>
                </div>
                <div className="text-left">
                  <p className="text-lg font-semibold">Khalti</p>
                  <p className="text-sm text-gray-600">
                    Coming soon
                  </p>
                </div>
              </div>
              <svg
                className="h-6 w-6 text-gray-400"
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
            </button>
          </div>

          <div className="mt-8 rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-800">
              <strong>Secure Payment:</strong> Your payment is processed
              securely through Nepal's trusted payment gateways.
            </p>
          </div>

          <button
            onClick={() => router.back()}
            className="mt-6 text-gray-600 hover:text-gray-900"
          >
            ← Go back
          </button>
        </div>
      </div>
    </div>
  );
}
