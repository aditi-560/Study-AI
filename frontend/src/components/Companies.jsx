import React from 'react';
import { HiOutlineLightBulb, HiOutlineCheckCircle, HiOutlineClipboardDocumentList, HiOutlineGlobeAlt, HiOutlineDevicePhoneMobile } from 'react-icons/hi2';

const Companies = () => {
  const features = [
    {
      title: 'Explains clearly',
      description: 'Breaks down complex topics with analogies and step-by-step reasoning.',
      Icon: HiOutlineLightBulb,
    },
    {
      title: 'Practice & feedback',
      description: 'Auto-generates quizzes with instant, supportive feedback.',
      Icon: HiOutlineCheckCircle,
    },
    {
      title: 'Flashcards & notes',
      description: 'Turn any content into concise, spaced‑repetition friendly cards.',
      Icon: HiOutlineClipboardDocumentList,
    },
    {
      title: 'Sources & research',
      description: 'Suggests credible references to deepen your understanding.',
      Icon: HiOutlineGlobeAlt,
    },
    {
      title: 'Works everywhere',
      description: 'Responsive, fast, and distraction‑free on desktop or mobile.',
      Icon: HiOutlineDevicePhoneMobile,
    },
  ];

  return (
    <section id="features" className="relative px-8 py-20 bg-black overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

      <div className="max-w-6xl mx-auto">
        <h2 className="text-center text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
          Everything you need to study better
        </h2>
        <p className="text-center text-gray-400 mb-12">Designed for students. Optimized for learning.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <f.Icon className="text-white text-xl" />
                </div>
                <h3 className="text-white font-semibold">{f.title}</h3>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <a href="/study-ai" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:scale-105 transition-all">
            Try Study AI now
          </a>
        </div>
      </div>
    </section>
  );
};

export default Companies;
