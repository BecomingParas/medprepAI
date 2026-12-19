'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';

// Match backend subscription plans
const SUBSCRIPTION_PLANS = [
  {
    id: 'FREE',
    name: 'Free Trial',
    price: 0,
    duration: '7 days',
    description: 'Try before you buy',
    features: [
      '50 MCQ questions',
      'Basic lessons access',
      'Limited mock tests',
      'Community support',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    id: 'BASIC',
    name: 'Basic',
    price: 499,
    duration: 'month',
    description: 'Perfect for getting started',
    features: [
      '500 MCQ questions',
      'All basic lessons',
      '5 mock exams per month',
      'Email support',
      'Progress tracking',
    ],
    cta: 'Get Basic',
    popular: false,
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 999,
    duration: 'month',
    description: 'Most popular choice',
    features: [
      'Unlimited MCQ questions',
      'All lessons & topics',
      'Unlimited mock exams',
      'AI tutor assistance',
      'Priority support',
      'Detailed analytics',
    ],
    cta: 'Get Pro',
    popular: true,
  },
  {
    id: 'COMPLETE',
    name: 'Complete',
    price: 1499,
    duration: 'month',
    description: 'Complete preparation package',
    features: [
      'Everything in Pro',
      'Live doubt sessions',
      'Personalized study plan',
      'Weekly assessments',
      'Exam strategies',
      '1-on-1 mentorship',
    ],
    cta: 'Get Complete',
    popular: false,
  },
  {
    id: 'ULTIMATE',
    name: 'Ultimate',
    price: 2499,
    duration: 'month',
    description: 'Maximum success guarantee',
    features: [
      'Everything in Complete',
      'Daily live classes',
      'Personal mentor',
      'Guaranteed score improvement',
      'Interview prep',
      'Career counseling',
    ],
    cta: 'Get Ultimate',
    popular: false,
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubscribe = async (planId: string) => {
    setLoading(planId);
    setError('');

    try {
      const response = await fetch('http://localhost:3333/api/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important: Include cookies for authentication
        body: JSON.stringify({ plan: planId }),
      });

      if (response.status === 401) {
        // Not authenticated, redirect to login
        router.push(`/auth/sign-in?redirect=/pricing`);
        return;
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create subscription');
      }

      const data = await response.json();
      const subscription = data.subscription;

      // Redirect to payment page with subscription details
      router.push(
        `/payment?subscription=${subscription.id}&plan=${subscription.plan}&amount=${subscription.priceNPR}`,
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-16">
      <div className="mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Choose Your Plan
          </h1>
          <p className="mt-4 text-xl text-gray-600">
            Start your medical entrance exam preparation journey today
          </p>
          {error && (
            <div className="mx-auto mt-4 max-w-md rounded-lg bg-red-50 p-4 text-red-800">
              {error}
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border-2 bg-white p-8 shadow-lg transition-all hover:shadow-2xl ${
                plan.popular
                  ? 'border-blue-500 ring-4 ring-blue-100'
                  : 'border-gray-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 transform">
                  <span className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-1 text-sm font-semibold text-white shadow-lg">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900">
                  {plan.name}
                </h3>
                <p className="mt-2 text-sm text-gray-600">{plan.description}</p>

                <div className="mt-6">
                  <span className="text-5xl font-bold tracking-tight text-gray-900">
                    NPR {plan.price}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-lg font-medium text-gray-600">
                      /{plan.duration}
                    </span>
                  )}
                </div>

                <ul className="mt-8 space-y-4">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className="h-5 w-5 flex-shrink-0 text-green-600" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleSubscribe(plan.id)}
                disabled={loading === plan.id}
                className={`mt-8 w-full rounded-lg px-6 py-4 text-center font-semibold shadow-md transition-all disabled:opacity-50 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                {loading === plan.id ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="h-5 w-5 animate-spin"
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
                    Creating...
                  </span>
                ) : (
                  plan.cta
                )}
              </button>

              {plan.id === 'FREE' && (
                <p className="mt-3 text-center text-xs text-gray-500">
                  No credit card required
                </p>
              )}
            </div>
          ))}
        </div>

        {/* AI Tutor Add-on */}
        <div className="mx-auto mt-16 max-w-4xl rounded-2xl border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-blue-50 p-8 shadow-xl">
          <div className="flex flex-col items-center gap-6 md:flex-row">
            <div className="flex-1">
              <div className="inline-flex rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-800">
                Add-on Available
              </div>
              <h3 className="mt-3 text-2xl font-bold text-gray-900">
                AI Tutor Enhancement
              </h3>
              <p className="mt-2 text-gray-600">
                Get personalized explanations, instant doubt clearing, and smart
                study recommendations powered by advanced AI.
              </p>
              <ul className="mt-4 space-y-2">
                {[
                  '24/7 AI-powered doubt clearing',
                  'Personalized concept explanations',
                  'Smart study recommendations',
                  'Adaptive learning path',
                ].map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-purple-600" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-center">
              <div className="rounded-lg bg-white p-6 shadow-lg">
                <p className="text-sm text-gray-600">Add for only</p>
                <p className="mt-1 text-4xl font-bold text-purple-600">
                  +NPR 299
                </p>
                <p className="text-sm text-gray-600">/month</p>
                <button
                  onClick={() => handleSubscribe('AI_TUTOR_ADDON')}
                  disabled={loading === 'AI_TUTOR_ADDON'}
                  className="mt-4 w-full rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-purple-700 disabled:opacity-50"
                >
                  {loading === 'AI_TUTOR_ADDON' ? 'Creating...' : 'Add AI Tutor'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Frequently Asked Questions
          </h2>
          <div className="mx-auto mt-10 max-w-3xl space-y-6 text-left">
            {[
              {
                q: 'Can I cancel anytime?',
                a: 'Yes, you can cancel your subscription at any time. You will continue to have access until the end of your current billing period.',
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept payments through eSewa, Nepal\'s most trusted digital wallet. Khalti support coming soon.',
              },
              {
                q: 'Is there a refund policy?',
                a: 'Yes, we offer a 7-day money-back guarantee if you are not satisfied with the platform.',
              },
              {
                q: 'Can I upgrade my plan later?',
                a: 'Absolutely! You can upgrade to a higher plan at any time, and we will prorate the charges.',
              },
            ].map((faq, idx) => (
              <details
                key={idx}
                className="group rounded-lg border border-gray-200 bg-white p-6"
              >
                <summary className="cursor-pointer font-semibold text-gray-900 group-open:text-blue-600">
                  {faq.q}
                </summary>
                <p className="mt-3 text-gray-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>

        {/* Trust Badge */}
        <div className="mt-16 text-center">
          <p className="text-sm text-gray-500">
            🔒 Secure payments powered by eSewa • Trusted by 10,000+ students
          </p>
        </div>
      </div>
    </div>
  );
}
