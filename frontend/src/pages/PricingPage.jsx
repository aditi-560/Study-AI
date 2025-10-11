import React from 'react';
import Header from '../components/Header';

const tiers = [
  {
    name: 'Starter',
    price: 'Free',
    desc: 'Great for trying Study AI',
    features: ['10 questions/day', 'Basic explanations', 'Email support'],
    cta: 'Get started',
  },
  {
    name: 'Pro',
    price: '$9/mo',
    desc: 'For focused students',
    features: ['Unlimited questions', 'Explain + Quiz + Plan', 'Notes RAG (100 docs)', 'Priority support'],
    cta: 'Upgrade to Pro',
    featured: true,
  },
  {
    name: 'Team',
    price: '$29/mo',
    desc: 'For study groups',
    features: ['Everything in Pro', 'Shared notes base', 'Admin controls', 'Email + chat support'],
    cta: 'Contact sales',
  },
];

const PricingPage = () => {
  return (
    <div className="bg-black min-h-screen text-white">
      <Header />
      <section className="relative px-8 pt-28 pb-16 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
            Simple pricing
          </h1>
          <p className="text-gray-400 mt-3">Start free. Upgrade when you need more power.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`p-6 rounded-2xl border ${
                t.featured ? 'bg-white/10 border-white/30 shadow-xl shadow-white/10' : 'bg-white/5 border-white/10'
              }`}
            >
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="text-xl font-semibold">{t.name}</h3>
                <span className="text-2xl font-bold">{t.price}</span>
              </div>
              <p className="text-gray-400 mb-4">{t.desc}</p>
              <ul className="space-y-2 text-sm text-gray-300 mb-6">
                {t.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-white/70"></span>
                    {f}
                  </li>
                ))}
              </ul>
              <button className={`w-full py-3 rounded-xl font-semibold transition-all ${
                t.featured ? 'bg-white text-black hover:bg-gray-200' : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}>
                {t.cta}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PricingPage;


