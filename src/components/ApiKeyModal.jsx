import { useState } from 'react';
import { X, Key, ExternalLink } from 'lucide-react';
import { useApi, PROVIDERS } from '../context/ApiContext';

export default function ApiKeyModal() {
  const { provider, apiKey, setApiKey, model, setModel, switchProvider, setShowModal } = useApi();
  const [showKey, setShowKey] = useState(false);
  const cfg = PROVIDERS[provider];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#1a1810] border border-gold-700/40 rounded-2xl p-6 shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gold-500/10 border border-gold-500/30 flex items-center justify-center">
              <Key className="w-4 h-4 text-gold-400" />
            </div>
            <div>
              <h2 className="text-white font-semibold font-serif">Configure AI Key</h2>
              <p className="text-stone-500 text-xs">Stored in memory only — never saved</p>
            </div>
          </div>
          <button onClick={() => setShowModal(false)} className="text-stone-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Provider Toggle */}
        <div className="flex gap-2 mb-4">
          {Object.entries(PROVIDERS).map(([key, p]) => (
            <button
              key={key}
              onClick={() => switchProvider(key)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                provider === key
                  ? 'bg-gold-500/20 border-gold-500/60 text-gold-300'
                  : 'bg-stone-900/60 border-stone-700/40 text-stone-400 hover:text-white hover:border-stone-600'
              }`}
            >
              {p.label}
              <span className={`block text-xs mt-0.5 font-normal ${provider === key ? 'text-gold-500/70' : 'text-stone-600'}`}>
                {p.badge}
              </span>
            </button>
          ))}
        </div>

        {/* API Key Input */}
        <div className="flex gap-2 mb-3">
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder={cfg.placeholder}
            className="flex-1 bg-stone-900/80 border border-stone-700/60 rounded-xl px-4 py-2.5 text-stone-100 text-sm placeholder-stone-600 focus:outline-none focus:border-gold-500/60 transition-colors"
          />
          <button
            onClick={() => setShowKey(v => !v)}
            className="px-4 py-2.5 bg-stone-900/80 border border-stone-700/60 rounded-xl text-stone-400 text-sm hover:text-white transition-colors"
          >
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>

        {/* Model Select */}
        <select
          value={model}
          onChange={e => setModel(e.target.value)}
          className="w-full bg-stone-900/80 border border-stone-700/60 rounded-xl px-4 py-2.5 text-stone-100 text-sm mb-3 focus:outline-none focus:border-gold-500/60 transition-colors"
        >
          {cfg.models.map(m => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>

        <p className="text-xs text-stone-600 mb-5">
          No key?{' '}
          <a href={cfg.link} target="_blank" rel="noopener noreferrer" className="text-gold-500 hover:text-gold-300 inline-flex items-center gap-1">
            {cfg.linkText} <ExternalLink className="w-3 h-3" />
          </a>
        </p>

        <button
          onClick={() => setShowModal(false)}
          className="w-full py-3 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-xl transition-colors text-sm"
        >
          Save & Continue
        </button>
      </div>
    </div>
  );
}
