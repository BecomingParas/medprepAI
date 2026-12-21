'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function PaymentFailurePage() {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason') || 'Payment was not completed';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-100">
          <svg
            className="h-12 w-12 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Payment Failed
        </h1>

        <p className="mt-4 text-gray-600">{reason}</p>

        <div className="mt-8 rounded-lg bg-yellow-50 p-4">
          <p className="text-sm text-yellow-800">
            <strong>Don't worry!</strong> No money has been deducted from your
            account. You can try again.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          <Link
            href="/pricing"
            className="block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Try Again
          </Link>
          <Link
            href="/contact"
            className="block text-blue-600 hover:text-blue-800"
          >
            Contact Support
          </Link>
          <Link
            href="/dashboard"
            className="block text-gray-600 hover:text-gray-900"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
