import React, { useState } from 'react';
import Header from '../components/Header';

const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="bg-black min-h-screen text-white">
      <Header />
      <section className="relative px-8 pt-28 pb-16 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
            Contact us
          </h1>
          <p className="text-gray-400 mt-3">Have questions about Study AI? We’d love to help.</p>
        </div>

        <form onSubmit={onSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-6 grid gap-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none"
              required
            />
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            rows="6"
            className="px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none resize-y"
            required
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">We’ll get back within 1–2 business days.</p>
            <button type="submit" className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition-all">
              Send message
            </button>
          </div>
          {sent && (
            <p className="text-sm text-green-300">Thanks! Your message has been recorded (demo).</p>
          )}
        </form>
      </section>
    </div>
  );
};

export default ContactPage;


