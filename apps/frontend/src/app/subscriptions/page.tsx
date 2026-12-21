'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from 'lucide-react';

interface Payment {
  id: string;
  amount: string;
  currency: string;
  method: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
}

interface Subscription {
  id: string;
  plan: string;
  status: string;
  priceNPR: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  payments: Payment[];
}

export default function SubscriptionsPage() {
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('http://localhost:3333/api/subscriptions', {
        credentials: 'include',
      });

      if (response.status === 401) {
        router.push('/auth/sign-in?redirect=/subscriptions');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch subscriptions');
      }

      const data = await response.json();
      setSubscriptions(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ACTIVE: {
        icon: CheckCircle,
        className: 'bg-green-100 text-green-800',
        label: 'Active',
      },
      PENDING: {
        icon: Clock,
        className: 'bg-yellow-100 text-yellow-800',
        label: 'Pending Payment',
      },
      TRIAL: {
        icon: Clock,
        className: 'bg-blue-100 text-blue-800',
        label: 'Trial',
      },
      CANCELLED: {
        icon: XCircle,
        className: 'bg-red-100 text-red-800',
        label: 'Cancelled',
      },
      EXPIRED: {
        icon: XCircle,
        className: 'bg-gray-100 text-gray-800',
        label: 'Expired',
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING;
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
      >
        <Icon className="h-3 w-3" />
        {config.label}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      COMPLETED: 'bg-green-100 text-green-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      FAILED: 'bg-red-100 text-red-800',
      REFUNDED: 'bg-gray-100 text-gray-800',
    };

    return (
      <span
        className={`rounded-full px-2 py-1 text-xs font-semibold ${statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING}`}
      >
        {status}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <RefreshCw className="mx-auto h-12 w-12 animate-spin text-blue-600" />
          <p className="mt-4 text-lg font-semibold text-gray-900">
            Loading subscriptions...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">
            Failed to Load
          </h1>
          <p className="mt-2 text-gray-600">{error}</p>
          <button
            onClick={fetchSubscriptions}
            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            My Subscriptions
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your active plans and view payment history
          </p>
        </div>

        {subscriptions.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-lg">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
              <CreditCard className="h-12 w-12 text-gray-400" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-gray-900">
              No Subscriptions Yet
            </h2>
            <p className="mt-2 text-gray-600">
              Start your learning journey by choosing a plan
            </p>
            <button
              onClick={() => router.push('/pricing')}
              className="mt-6 rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              View Plans
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Active Subscriptions */}
            {subscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="overflow-hidden rounded-2xl bg-white shadow-lg"
              >
                {/* Subscription Header */}
                <div className="border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50 p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-bold text-gray-900">
                          {subscription.plan.replace('_', ' ')} Plan
                        </h2>
                        {getStatusBadge(subscription.status)}
                      </div>
                      <p className="mt-2 text-sm text-gray-600">
                        Subscription ID: {subscription.id.slice(0, 8)}...
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-3xl font-bold text-green-600">
                        NPR {subscription.priceNPR}
                      </p>
                      <p className="text-sm text-gray-600">per month</p>
                    </div>
                  </div>
                </div>

                {/* Subscription Details */}
                <div className="grid gap-6 p-6 md:grid-cols-3">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Start Date
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        {formatDate(subscription.startDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        End Date
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        {formatDate(subscription.endDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Created
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        {formatDate(subscription.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment History */}
                {subscription.payments && subscription.payments.length > 0 && (
                  <div className="border-t border-gray-200 bg-gray-50 p-6">
                    <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
                      <CreditCard className="h-5 w-5" />
                      Payment History
                    </h3>
                    <div className="space-y-3">
                      {subscription.payments.map((payment) => (
                        <div
                          key={payment.id}
                          className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                              <CreditCard className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                NPR {payment.amount}
                              </p>
                              <p className="text-sm text-gray-600">
                                {payment.method} •{' '}
                                {formatDate(payment.createdAt)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            {getPaymentStatusBadge(payment.status)}
                            {payment.paidAt && (
                              <p className="mt-1 text-xs text-gray-500">
                                Paid: {formatDate(payment.paidAt)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                {subscription.status === 'PENDING' && (
                  <div className="border-t border-gray-200 bg-yellow-50 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-yellow-900">
                          Payment Required
                        </p>
                        <p className="text-sm text-yellow-700">
                          Complete payment to activate your subscription
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          router.push(
                            `/payment?subscription=${subscription.id}&plan=${subscription.plan}&amount=${subscription.priceNPR}`,
                          )
                        }
                        className="rounded-lg bg-yellow-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-yellow-700"
                      >
                        Pay Now
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Add More */}
        {subscriptions.length > 0 && (
          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/pricing')}
              className="rounded-lg border-2 border-blue-600 bg-white px-8 py-3 font-semibold text-blue-600 transition-colors hover:bg-blue-50"
            >
              Upgrade or Add New Plan
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
