import React, { useEffect, useRef, useState } from 'react';
import Header from '../components/Header';
import { setToken } from '../utils/auth';
import { animate } from 'animejs';

 const LoginPage = () => {
   const wavesRef = useRef(null);
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`http://localhost:3000/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed');
      setToken(data.token);
      window.location.href = '/dashboard';
    } catch (e) {
      setError(e.message);
    }
  };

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

   return (
     <div className="bg-black min-h-screen text-white">
       <Header />
       <section className="relative px-8 pt-28 pb-24 max-w-6xl mx-auto">
         {/* Animated Waves */}
         <div ref={wavesRef} className="pointer-events-none absolute inset-x-0 bottom-0 z-0">
           <svg width="100%" height="200" viewBox="0 0 1440 200" preserveAspectRatio="none" className="opacity-50">
             <defs>
               <linearGradient id="waveLogin1" x1="0" x2="1" y1="0" y2="0">
                 <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
                 <stop offset="50%" stopColor="#9ca3af" stopOpacity="0.6" />
                 <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
               </linearGradient>
               <linearGradient id="waveLogin2" x1="0" x2="1" y1="0" y2="0">
                 <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
                 <stop offset="50%" stopColor="#d1d5db" stopOpacity="0.7" />
                 <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
               </linearGradient>
             </defs>
             <g className="wave-group">
               <path className="wave-path" d="M0 120 C 240 80, 480 160, 720 110 C 960 60, 1200 150, 1440 100" fill="none" stroke="url(#waveLogin1)" strokeWidth="2" strokeLinecap="round" />
             </g>
             <g className="wave-group">
               <path className="wave-path" d="M0 160 C 240 120, 480 200, 720 150 C 960 100, 1200 190, 1440 140" fill="none" stroke="url(#waveLogin2)" strokeWidth="2" strokeLinecap="round" />
             </g>
           </svg>
         </div>

         <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
           <div className="hidden md:block">
             <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
               {mode === 'login' ? 'Welcome back' : 'Create your account'}
             </h1>
             <p className="text-gray-400 max-w-sm">Sign in to access your dashboard, manage your Gemini API key, and start studying with your personal assistant.</p>
           </div>
           <form onSubmit={onSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-6 grid gap-4 max-w-md w-full mx-auto">
          {error && <p className="text-sm text-red-400">{error}</p>}
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Email"
            className="px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none"
            required
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            className="px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none"
            required
          />
          <button className="w-full py-3 rounded-xl font-semibold bg-white text-black hover:bg-gray-200 transition-all">
            {mode === 'login' ? 'Login' : 'Sign up'}
          </button>
          <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-xs text-gray-400 hover:text-gray-200">
            {mode === 'login' ? 'No account? Sign up' : 'Have an account? Login'}
          </button>
         </form>
         </div>
      </section>
    </div>
  );
};

export default LoginPage;


