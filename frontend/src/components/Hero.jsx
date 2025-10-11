import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineChatBubbleLeftRight, HiOutlineLightBulb, HiOutlineCheckCircle, HiOutlineCalendarDays } from 'react-icons/hi2';
import { animate } from 'animejs';



const Hero = () => {
  const wavesRef = useRef(null);

  useEffect(() => {
    const container = wavesRef.current;
    if (!container) return;

    const paths = container.querySelectorAll('.wave-path');
    const groups = container.querySelectorAll('.wave-group');

    // Animate line drawing shimmer (compute lengths manually)
    const dashAnimations = Array.from(paths).map((p, i) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      return animate(p, {
        strokeDashoffset: [len, 0],
        easing: 'easeInOutSine',
        duration: 4000,
        direction: 'alternate',
        loop: true,
        delay: i * 250,
      });
    });

    // Gentle vertical float per group
    const floatAnimations = Array.from(groups).map((g, i) => (
      animate(g, {
        translateY: [0, -8],
        easing: 'easeInOutSine',
        duration: 3200,
        direction: 'alternate',
        loop: true,
        delay: i * 300,
      })
    ));

    return () => {
      dashAnimations.forEach(a => a?.pause?.());
      floatAnimations.forEach(a => a?.pause?.());
    };
  }, []);
  return (
    <section className="relative min-h-screen flex items-center justify-center px-8 pt-32 pb-16 overflow-hidden bg-black">
      {/* Animated Background Orbs */}
      <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-white/10 blur-[120px] animate-[float_20s_ease-in-out_infinite]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-white/10 blur-[120px] animate-[float_25s_ease-in-out_infinite_reverse]"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-white/5 blur-[120px] animate-[float_30s_ease-in-out_infinite]"></div>

      {/* Animated Waves (anime.js) */}
      <div ref={wavesRef} className="pointer-events-none absolute inset-x-0 bottom-0 z-0">
        <svg width="100%" height="220" viewBox="0 0 1440 220" preserveAspectRatio="none" className="opacity-60">
          <defs>
            <linearGradient id="waveGrad1" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
              <stop offset="50%" stopColor="#d1d5db" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="waveGrad2" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
              <stop offset="50%" stopColor="#9ca3af" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
            </linearGradient>
            <filter id="blurGlow" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>

          <g className="wave-group" filter="url(#blurGlow)">
            <path className="wave-path" d="M0 120 C 240 80, 480 160, 720 110 C 960 60, 1200 150, 1440 100" fill="none" stroke="url(#waveGrad1)" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="wave-group">
            <path className="wave-path" d="M0 160 C 240 120, 480 200, 720 150 C 960 100, 1200 190, 1440 140" fill="none" stroke="url(#waveGrad2)" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="wave-group" filter="url(#blurGlow)">
            <path className="wave-path" d="M0 200 C 240 160, 480 220, 720 180 C 960 140, 1200 230, 1440 180" fill="none" stroke="url(#waveGrad1)" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-8 animate-[fadeInUp_0.8s_ease-out_0.2s_both]">
          <span className="text-white font-bold text-sm">Study AI</span>
          <span className="text-gray-400 text-sm">Your personal AI tutor</span>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-[1.15]">
          <span className="block bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent animate-[fadeInUp_1s_ease-out_0.4s_both]">
            Study smarter with AI.
          </span>
          <span className="block bg-gradient-to-r from-white via-blue-200 to-cyan-200 bg-clip-text text-transparent animate-[fadeInUp_1s_ease-out_0.6s_both]">
            Chat. Explain. Quiz. Plan.
          </span>
        </h1>

        {/* Description */}
        <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed animate-[fadeInUp_1s_ease-out_0.8s_both]">
          A focused AI study assistant for math, science, programming, languages, history and more.
          Built for fast explanations, interactive practice, and personalized study plans.
        </p>

        {/* Pill features */}
        <div className="flex flex-wrap gap-3 justify-center mb-10 animate-[fadeInUp_1s_ease-out_0.9s_both]">
          <span className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm text-gray-200 flex items-center gap-2"><HiOutlineChatBubbleLeftRight /> Chat</span>
          <span className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm text-gray-200 flex items-center gap-2"><HiOutlineLightBulb /> Explain</span>
          <span className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm text-gray-200 flex items-center gap-2"><HiOutlineCheckCircle /> Quiz</span>
          <span className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm text-gray-200 flex items-center gap-2"><HiOutlineCalendarDays /> Plan</span>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-[fadeInUp_1s_ease-out_1s_both]">
          <Link to="/study-ai" className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-white hover:bg-gray-100 text-black font-semibold transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-white/20">
            Start studying
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
              <path d="M13 5L5 13M13 5H7M13 5V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          <a href="#features" className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white font-semibold backdrop-blur-sm transition-all duration-300 hover:scale-105">
            See how it helps
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform duration-300 group-hover:translate-x-1">
              <path d="M6 9L12 9M12 9L9 6M12 9L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
