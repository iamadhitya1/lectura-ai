import { createContext, useContext, useState } from 'react';

const ApiContext = createContext(null);

export const PROVIDERS = {
  groq: {
    label: 'Groq',
    badge: 'Free · No billing needed',
    placeholder: 'gsk_...',
    link: 'https://console.groq.com/keys',
    linkText: 'Get free Groq key →',
    models: [
      { value: 'llama-3.3-70b-versatile', label: 'LLaMA 3.3 70B (Best)' },
      { value: 'llama-3.1-8b-instant',    label: 'LLaMA 3.1 8B (Fastest)' },
      { value: 'gemma2-9b-it',            label: 'Gemma 2 9B' },
    ],
  },
  gemini: {
    label: 'Google Gemini',
    badge: 'Free tier available',
    placeholder: 'AIza...',
    link: 'https://aistudio.google.com/app/apikey',
    linkText: 'Get Gemini key →',
    models: [
      { value: 'gemini-2.0-flash',      label: 'Gemini 2.0 Flash (Best)' },
      { value: 'gemini-2.0-flash-lite', label: 'Gemini 2.0 Flash Lite' },
    ],
  },
};

export function ApiProvider({ children }) {
  const [provider, setProvider] = useState('groq');
  const [apiKey,   setApiKey]   = useState('');
  const [model,    setModel]    = useState(PROVIDERS.groq.models[0].value);
  const [showModal, setShowModal] = useState(false);

  function switchProvider(p) {
    setProvider(p);
    setModel(PROVIDERS[p].models[0].value);
    setApiKey('');
  }

  const isConfigured = apiKey.trim().length > 0;

  return (
    <ApiContext.Provider value={{
      provider, setProvider, apiKey, setApiKey,
      model, setModel, switchProvider, showModal,
      setShowModal, isConfigured,
    }}>
      {children}
    </ApiContext.Provider>
  );
}

export function useApi() {
  return useContext(ApiContext);
}
