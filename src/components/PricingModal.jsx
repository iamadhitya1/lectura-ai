import { useState } from 'react';
import { X, Zap, Check } from 'lucide-react';

// ── Replace these with your Lectura.AI Razorpay plan IDs ──────────────────────
const PLAN_MONTHLY = 'plan_SuPyx0kmJaUfpJ'; // ₹199/month
const PLAN_YEARLY  = 'plan_SuPzYsk79dHl4x';  // ₹1,499/year
const RZP_KEY      = import.meta.env.VITE_RAZORPAY_KEY_ID;
// ─────────────────────────────────────────────────────────────────────────────

const FEATURES = [
  'Unlimited AI formatting',
  'Unlimited document analyses',
  'Audio upload + Whisper transcription',
  'Unlimited flashcards & quizzes',
  'Unlimited Q&A on documents',
  'Download notes as Markdown',
];

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function PricingModal({ onClose, onUpgrade }) {
  const [selected, setSelected] = useState('monthly');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  async function handleUpgrade() {
    setLoading(true);
    setError('');

    try {
      const planId = selected === 'monthly' ? PLAN_MONTHLY : PLAN_YEARLY;

      // 1. Create subscription on server
      const subRes = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, planType: selected }),
      });
      const subData = await subRes.json();
      if (!subRes.ok) throw new Error(subData.error || 'Could not create subscription');

      // 2. Load Razorpay checkout script
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Failed to load Razorpay. Check your connection.');

      // 3. Open checkout
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key:             RZP_KEY,
          subscription_id: subData.subscriptionId,
          name:            'Lectura.AI',
          description:     `Pro ${selected === 'monthly' ? 'Monthly' : 'Yearly'} Plan`,
          theme:           { color: '#d4a853' },
          handler: async (response) => {
            try {
              // 4. Verify payment
              const vRes = await fetch('/api/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(response),
              });
              const vData = await vRes.json();
              if (!vData.verified) throw new Error('Payment verification failed');
              onUpgrade(vData.subscriptionId);
              resolve();
            } catch (e) {
              reject(e);
            }
          },
          modal: {
            ondismiss: () => reject(new Error('cancelled')),
          },
        });
        rzp.open();
      });
    } catch (e) {
      if (e.message !== 'cancelled') setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100,
               display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="glass-card rounded-2xl w-full max-w-md p-6" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Zap className="w-5 h-5 text-gold-400" />
              <h2 className="font-serif text-white text-xl font-bold">Lectura.AI Pro</h2>
            </div>
            <p className="text-stone-400 text-sm">Unlock your full academic second brain.</p>
          </div>
          <button onClick={onClose} className="text-stone-600 hover:text-stone-400 transition-colors p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plan toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem' }}>
          {[
            { id: 'monthly', label: 'Monthly', price: '₹199', sub: 'per month' },
            { id: 'yearly',  label: 'Yearly',  price: '₹1,499', sub: 'per year · save 37%' },
          ].map(plan => (
            <button
              key={plan.id}
              onClick={() => setSelected(plan.id)}
              className={`flex-1 rounded-xl p-4 border text-left transition-all ${
                selected === plan.id
                  ? 'bg-gold-500/15 border-gold-500/50'
                  : 'border-stone-700/60 hover:border-stone-600 bg-stone-900/40'
              }`}
            >
              <p className={`text-xs font-semibold mb-1 ${selected === plan.id ? 'text-gold-400' : 'text-stone-500'}`}>
                {plan.label}
              </p>
              <p className={`font-serif text-xl font-bold ${selected === plan.id ? 'text-white' : 'text-stone-400'}`}>
                {plan.price}
              </p>
              <p className="text-stone-500 text-xs">{plan.sub}</p>
            </button>
          ))}
        </div>

        {/* Features */}
        <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: '1.25rem' }}>
          {FEATURES.map(f => (
            <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Check className="w-4 h-4 text-gold-400 shrink-0" />
              <span className="text-stone-300 text-sm">{f}</span>
            </li>
          ))}
        </ul>

        {/* Error */}
        {error && (
          <p className="text-red-400 text-xs mb-3 bg-red-950/40 border border-red-700/40 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {/* CTA */}
        <button
          onClick={handleUpgrade}
          disabled={loading}
          className="w-full py-3 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 disabled:cursor-not-allowed text-stone-950 font-bold rounded-xl transition-all text-sm"
        >
          {loading ? 'Opening checkout…' : `Upgrade to Pro — ${selected === 'monthly' ? '₹199/month' : '₹1,499/year'}`}
        </button>

        <p className="text-stone-600 text-xs text-center mt-3">Cancel anytime · Secured by Razorpay</p>
      </div>
    </div>
  );
}
