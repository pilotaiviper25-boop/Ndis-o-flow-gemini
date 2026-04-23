import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Check, ShieldCheck, Zap, Loader2, Info } from 'lucide-react';
import { auth } from '../firebase';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder');

const pricingPlans = [
  {
    key: 'starter',
    name: 'Starter',
    price: 'A$49',
    interval: '/mo',
    description: 'Perfect for solo operators and small teams',
    priceId: 'price_starter_placeholder', // replace with real price IDs
    isSubscription: true,
    features: [
      'Up to 20 clients',
      'Up to 3 staff accounts',
      'Basic dashboard',
      'Document storage (5GB)',
      'Basic invoicing',
      'Notes & messaging'
    ]
  },
  {
    key: 'pro',
    name: 'Professional',
    price: 'A$149',
    interval: '/mo',
    description: 'For growing NDIS businesses',
    priceId: 'price_pro_placeholder',
    isSubscription: true,
    popular: true,
    features: [
      'Includes all AI Premium features',
      'Up to 100 clients',
      'Up to 10 staff accounts',
      'Advanced dashboard',
      'Document storage (50GB)',
      'Full invoicing & billing',
      'Scheduling & rostering'
    ]
  },
  {
    key: 'enterprise',
    name: 'Agency & Enterprise',
    price: 'A$399',
    interval: '/mo',
    description: 'For large providers and multi-team operations',
    priceId: 'price_enterprise_placeholder',
    isSubscription: true,
    features: [
      'Includes all AI Premium features',
      'Unlimited clients',
      'Unlimited staff accounts',
      'Role-based access control',
      'Document storage (500GB)',
      'Advanced invoicing & billing',
      'Full scheduling & automation'
    ]
  }
];

export function Subscription() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (priceId: string, isSubscription: boolean, key: string) => {
    try {
      setLoadingPlan(key);
      setError(null);
      
      const user = auth.currentUser;
      // Get firebase id token if available
      const idToken = user ? await user.getIdToken() : ''; 

      // Create checkout session on backend
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-uid': user?.uid || 'temp_user_id', // auth context for tenantScope
        },
        body: JSON.stringify({ priceId, isSubscription }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const { url } = await response.json();
      
      // Redirect to Stripe checkout page
      if (url) {
        window.location.href = url;
      } else {
        throw new Error("No checkout URL returned from server.");
      }
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during checkout initialization.');
      setLoadingPlan(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 min-h-screen pt-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Choose the plan that fits your NDIS business. All plans include a 14-day free trial.
        </p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 text-center max-w-2xl mx-auto font-medium">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto relative z-10">
        {pricingPlans.map((plan) => (
          <div 
            key={plan.key} 
            className={`relative flex flex-col p-8 bg-white rounded-3xl border-2 shadow-sm transition-all duration-200 ${
              plan.popular 
                ? 'border-indigo-500 shadow-indigo-100 shadow-xl scale-100 md:scale-105 z-20' 
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            {plan.popular && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="bg-indigo-500 text-white text-xs font-bold px-4 py-1.5 uppercase tracking-wider rounded-full flex items-center gap-1 shadow-sm">
                  <Zap className="w-3 h-3" /> Most Popular
                </span>
              </div>
            )}
            
            <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
            <p className="text-slate-500 text-sm mb-6 h-10">{plan.description}</p>
            
            <div className="mb-2">
              <span className="text-5xl font-extrabold text-slate-900 tracking-tight">{plan.price}</span>
              <span className="text-slate-500 font-medium">{plan.interval}</span>
            </div>
            <p className="text-xs text-slate-500 font-medium mb-6 uppercase tracking-wider">AUD · Billed monthly · Cancel anytime</p>
            
            <button
              onClick={() => handleSubscribe(plan.priceId, plan.isSubscription, plan.key)}
              disabled={loadingPlan !== null}
              className={`w-full py-4 px-6 rounded-xl font-bold transition-all shadow-sm active:scale-[0.98] flex justify-center items-center gap-2 mb-8 ${
                plan.popular 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-md' 
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              } ${loadingPlan !== null ? 'opacity-80 cursor-not-allowed' : ''}`}
            >
              {loadingPlan === plan.key ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
              ) : (
                'Start Free Trial'
              )}
            </button>

            <ul className="space-y-4 flex-1">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex gap-3 text-slate-700">
                  <ShieldCheck className={`w-5 h-5 shrink-0 ${plan.popular ? 'text-indigo-500' : 'text-slate-400'}`} />
                  <span className="font-medium text-sm sm:text-base leading-tight">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      
      {/* Full Feature Comparison */}
      <div className="mt-24 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3">Full Feature Comparison</h2>
          <p className="text-slate-500">See exactly what's included in each plan</p>
        </div>

        <div className="overflow-x-auto bg-white rounded-3xl border border-slate-200 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                <th className="p-6 font-bold text-slate-900 w-1/4">Feature</th>
                <th className="p-6">
                  <div className="font-bold text-slate-900 text-lg">Starter</div>
                  <div className="text-sm text-slate-500">A$49/mo AUD</div>
                </th>
                <th className="p-6">
                  <div className="font-bold text-indigo-600 text-lg flex items-center gap-1">Professional <Zap className="w-4 h-4" /></div>
                  <div className="text-sm text-slate-500">A$149/mo AUD</div>
                </th>
                <th className="p-6">
                  <div className="font-bold text-slate-900 text-lg">Agency & Enterprise</div>
                  <div className="text-sm text-slate-500">A$399/mo AUD</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
              {/* Category: Participants & Workers */}
              <tr className="bg-slate-50">
                <td colSpan={4} className="p-4 font-bold text-slate-900">Participants & Workers</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Participants</td>
                <td className="p-4">Up to 20</td>
                <td className="p-4">Up to 100</td>
                <td className="p-4">Unlimited</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Staff accounts</td>
                <td className="p-4">Up to 3</td>
                <td className="p-4">Up to 10</td>
                <td className="p-4">Unlimited</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Participant portal</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Worker scheduling & rostering</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Shift swaps & availability</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Role-based access control</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>

              {/* Category: Finance & Billing */}
              <tr className="bg-slate-50">
                <td colSpan={4} className="p-4 font-bold text-slate-900">Finance & Billing</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Invoicing & billing</td>
                <td className="p-4">Basic</td>
                <td className="p-4">Full</td>
                <td className="p-4">Full</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Budget tracking</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Payroll processing</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Reconciliation tools</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Spending reports & analytics</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>

              {/* Category: Documents & Compliance */}
              <tr className="bg-slate-50">
                <td colSpan={4} className="p-4 font-bold text-slate-900">Documents & Compliance</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Document storage</td>
                <td className="p-4 font-bold text-slate-900">5 GB</td>
                <td className="p-4 font-bold text-indigo-600">50 GB</td>
                <td className="p-4 font-bold text-slate-900">500 GB</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Document vault (encrypted)</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Incident management</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Compliance monitor & scanning</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Certification expiry tracking</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">NDIS provider register</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4 font-medium text-indigo-600">Automated</td>
                <td className="p-4 font-medium text-slate-900">Automated</td>
              </tr>

              {/* Category: AI Premium Features */}
              <tr className="bg-indigo-50/50">
                <td colSpan={4} className="p-4 font-bold text-indigo-900 flex items-center gap-2">
                  🤖 AI Premium Features
                  <span className="text-xs bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md uppercase tracking-wider">Professional +</span>
                </td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">🎙 Voice Memo → Progress Notes</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">📄 AI Plan Interpreter</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">🏢 Personalised Service Matching</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">🧾 Automated NDIS Claim Generation</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">🛡 AI Incident Report Wizard</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">📊 AI Progress Reports & Analysis</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>

              {/* Category: Platform & Support */}
              <tr className="bg-slate-50">
                <td colSpan={4} className="p-4 font-bold text-slate-900">Platform & Support</td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Reporting & analytics</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Activity log & audit trail</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Automation workflows</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-indigo-500" /></td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">White-label branding</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Custom integrations</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4 text-slate-300">-</td>
                <td className="p-4"><Check className="w-5 h-5 text-slate-900" /></td>
              </tr>
              <tr>
                <td className="p-4 pl-6 text-slate-500">Support</td>
                <td className="p-4">Email</td>
                <td className="p-4 font-bold text-indigo-600">Priority email</td>
                <td className="p-4 font-bold">Dedicated + SLA</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Trust & FAQ Footer */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto py-12 border-t border-slate-200">
        <div>
          <h4 className="font-bold text-slate-900 mb-2">14-Day Free Trial</h4>
          <p className="text-slate-500 text-sm">No credit card required. Full access to all features on your chosen plan during the trial.</p>
        </div>
        <div>
          <h4 className="font-bold text-slate-900 mb-2">Cancel Anytime</h4>
          <p className="text-slate-500 text-sm">No lock-in contracts. Downgrade or cancel from your billing settings at any time.</p>
        </div>
        <div>
          <h4 className="font-bold text-slate-900 mb-2">Need Enterprise?</h4>
          <p className="text-slate-500 text-sm mb-3">Custom pricing, white-label branding, and dedicated support for large providers.</p>
          <button className="text-indigo-600 font-bold hover:underline text-sm flex items-center gap-1">Contact us &rarr;</button>
        </div>
      </div>
      
    </div>
  );
}
