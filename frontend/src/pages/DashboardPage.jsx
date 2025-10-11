import React, { useEffect, useRef, useState } from 'react';
import Header from '../components/Header';
import { fetchWithAuth, getToken, setToken } from '../utils/auth';
import { animate } from 'animejs';

const DashboardPage = () => {
  const [apiKey, setApiKey] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const wavesRef = useRef(null);

  useEffect(() => {
    if (!getToken()) {
      window.location.href = '/login';
      return;
    }
    (async () => {
      try {
        const res = await fetchWithAuth('/api/user/key');
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        if (data.success) setApiKey(data.apiKey || '');
      } catch {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    const container = wavesRef.current;
    if (!container) return;
    const paths = container.querySelectorAll('.wave-path');
    const groups = container.querySelectorAll('.wave-group');
    const dashAnimations = Array.from(paths).map((p, i) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      return animate(p, {
        strokeDashoffset: [len, 0],
        easing: 'easeInOutSine',
        duration: 3800,
        direction: 'alternate',
        loop: true,
        delay: i * 220,
      });
    });
    const floatAnimations = Array.from(groups).map((g, i) => (
      animate(g, {
        translateY: [0, -8],
        easing: 'easeInOutSine',
        duration: 3000,
        direction: 'alternate',
        loop: true,
        delay: i * 260,
      })
    ));
    return () => {
      dashAnimations.forEach(a => a?.pause?.());
      floatAnimations.forEach(a => a?.pause?.());
    };
  }, []);

  const onSave = async () => {
    const res = await fetchWithAuth('/api/user/key', {
      method: 'POST',
      body: JSON.stringify({ apiKey })
    });
    const data = await res.json();
    setSaved(!!data.success);
  };

  const onLogout = () => {
    setToken('');
    window.location.href = '/login';
  };

  return (
    <div className="bg-black min-h-screen text-white">
      <Header />
      <section className="relative px-8 pt-28 pb-24 max-w-6xl mx-auto">
        {/* Animated Waves */}
        <div ref={wavesRef} className="pointer-events-none absolute inset-x-0 bottom-0 z-0">
          <svg width="100%" height="200" viewBox="0 0 1440 200" preserveAspectRatio="none" className="opacity-50">
            <defs>
              <linearGradient id="waveDash1" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
                <stop offset="50%" stopColor="#9ca3af" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="waveDash2" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
                <stop offset="50%" stopColor="#d1d5db" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <g className="wave-group">
              <path className="wave-path" d="M0 120 C 240 80, 480 160, 720 110 C 960 60, 1200 150, 1440 100" fill="none" stroke="url(#waveDash1)" strokeWidth="2" strokeLinecap="round" />
            </g>
            <g className="wave-group">
              <path className="wave-path" d="M0 160 C 240 120, 480 200, 720 150 C 960 100, 1200 190, 1440 140" fill="none" stroke="url(#waveDash2)" strokeWidth="2" strokeLinecap="round" />
            </g>
          </svg>
        </div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">Dashboard</h1>
          <button onClick={onLogout} className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-sm hover:bg-white/20">Logout</button>
        </div>
        <div className="relative z-10 grid md:grid-cols-2 gap-10 items-start">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            {!loaded ? (
              <p className="text-gray-400">Loading…</p>
            ) : (
              <>
                <div>
                  <label className="text-sm text-gray-400">Gemini API Key</label>
                  <input
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIza..."
                    className="mt-1 w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none"
                  />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <button onClick={onSave} className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-200">Save key</button>
                  {saved && <span className="text-green-300 text-sm">Saved!</span>}
                </div>
                <p className="mt-2 text-xs text-gray-500">Stored encrypted on the server. Used automatically in chat.</p>
              </>
            )}
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-2">Account</h2>
            <ul className="text-sm text-gray-300 space-y-2">
              <li>Auth: JWT (localStorage)</li>
              <li>Key storage: AES‑GCM encrypted</li>
              <li>RAG: Per-user key in effect when logged in</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;


