import React, { useState, useRef, useEffect } from 'react';
import { animate } from 'animejs';
import { getToken, fetchWithAuth } from '../utils/auth';
import { API_BASE } from '../utils/auth';
import {
  HiOutlineBookOpen,
  HiOutlineBeaker,
  HiOutlineGlobeAlt,
  HiOutlineClock,
  HiOutlineDocumentText,
  HiOutlineSparkles,
  HiOutlineChatBubbleLeftRight,
  HiOutlineLightBulb,
  HiOutlineCheckCircle,
  HiOutlineCalendarDays,
  HiOutlinePencilSquare,
  HiOutlineClipboardDocumentList,
  HiOutlineUser,
} from 'react-icons/hi2';
import { RiCodeLine } from 'react-icons/ri';

const StudyAI = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Welcome to Study AI. I can help you with:\n\n- Homework and assignments\n- Explaining complex concepts\n- Creating study plans\n- Practice problems\n- Study tips and techniques\n\nWhat subject are you working on today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('general');
  const [studyMode, setStudyMode] = useState('chat');
  const [useRag, setUseRag] = useState(false);
  const [showAddNotes, setShowAddNotes] = useState(false);
  const [notesTitle, setNotesTitle] = useState('');
  const [notesText, setNotesText] = useState('');
  const messagesEndRef = useRef(null);

  const subjects = [
    { id: 'general', name: 'General', Icon: HiOutlineBookOpen, color: 'from-purple-500 to-pink-500' },
    { id: 'math', name: 'Mathematics', Icon: HiOutlineBookOpen, color: 'from-blue-500 to-cyan-500' },
    { id: 'science', name: 'Science', Icon: HiOutlineBeaker, color: 'from-green-500 to-emerald-500' },
    { id: 'programming', name: 'Programming', Icon: RiCodeLine, color: 'from-orange-500 to-red-500' },
    { id: 'language', name: 'Languages', Icon: HiOutlineGlobeAlt, color: 'from-teal-500 to-blue-500' },
    { id: 'history', name: 'History', Icon: HiOutlineClock, color: 'from-amber-500 to-yellow-500' },
    { id: 'literature', name: 'Literature', Icon: HiOutlineDocumentText, color: 'from-rose-500 to-pink-500' },
  ];

  const studyModes = [
    { id: 'chat', name: 'Chat', Icon: HiOutlineChatBubbleLeftRight, desc: 'Conversational' },
    { id: 'explain', name: 'Explain', Icon: HiOutlineLightBulb, desc: 'Detailed' },
    { id: 'quiz', name: 'Quiz Me', Icon: HiOutlineCheckCircle, desc: 'Practice' },
    { id: 'plan', name: 'Study Plan', Icon: HiOutlineCalendarDays, desc: 'Organize' },
  ];

  // Study tools shortcuts (prefill prompts for focused workflows)
  const tools = [
    {
      id: 'flashcards',
      name: 'Flashcards',
      Icon: HiOutlineClipboardDocumentList,
      prompt:
        'Create 15 concise flashcards from the following material. Format as Q: question / A: answer. Keep answers short and memorable. Topic: ',
    },
    {
      id: 'quizgen',
      name: 'Quiz Generator',
      Icon: HiOutlineCheckCircle,
      prompt:
        'Generate a 10-question quiz with increasing difficulty on this topic. Provide answer key at the end. Topic: ',
    },
    {
      id: 'summarize',
      name: 'Summarizer',
      Icon: HiOutlineDocumentText,
      prompt:
        'Summarize the following text into key bullet points and a 2-sentence takeaway. Text: ',
    },
    {
      id: 'outline',
      name: 'Outline',
      Icon: HiOutlineBookOpen,
      prompt:
        'Create a structured study outline with sections, subsections, and time estimates for: ',
    },
    {
      id: 'citations',
      name: 'Citations',
      Icon: HiOutlineGlobeAlt,
      prompt:
        'Suggest credible sources and references (with brief notes) for researching: ',
    },
    {
      id: 'code',
      name: 'Code Helper',
      Icon: RiCodeLine,
      prompt:
        'Explain and improve the following code. Identify bugs, edge cases, and provide an optimized version with comments. Language: ',
    },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleIndexNotes = async () => {
    if (!notesText.trim()) return;
    try {
      const response = await fetch(`${API_BASE}/api/rag/index`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documents: [
            { id: Date.now().toString(), title: notesTitle || 'Notes', text: notesText, source: 'user' }
          ]
        })
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || 'Indexing failed');
      setShowAddNotes(false);
      setNotesTitle('');
      setNotesText('');
      setMessages(prev => [...prev, { role: 'assistant', content: `Indexed ${data.added} chunks from your notes.`, timestamp: new Date() }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Indexing error: ${e.message}`, timestamp: new Date(), isError: true }]);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Background grayscale orb animation with anime.js
  useEffect(() => {
    const orbs = document.querySelectorAll('.bg-orb');
    if (!orbs.length) return;
    const animations = Array.from(orbs).map((el, i) => (
      animate(el, {
        translateX: [0, i % 2 === 0 ? 20 : -20],
        translateY: [0, i % 2 === 0 ? -20 : 20],
        opacity: [0.3, 0.6],
        duration: 8000 + i * 500,
        direction: 'alternate',
        easing: 'easeInOutSine',
        loop: true,
      })
    ));
    return () => animations.forEach(a => a?.pause?.());
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date(),
      subject: selectedSubject,
      mode: studyMode
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const endpoint = useRag ? `${API_BASE}/api/study-ai-rag` : `${API_BASE}/api/study-ai`;
      const body = useRag
        ? { query: input, subject: selectedSubject, mode: studyMode }
        : { messages: [...messages, userMessage], subject: selectedSubject, mode: studyMode };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.success) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.response,
          timestamp: new Date()
        }]);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please make sure the backend server is running and try again.",
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { text: "Explain this concept to me", Icon: HiOutlineLightBulb },
    { text: "Help me with homework", Icon: HiOutlinePencilSquare },
    { text: "Create a study plan", Icon: HiOutlineCalendarDays },
    { text: "Generate practice problems", Icon: HiOutlineClipboardDocumentList },
  ];

  const currentSubject = subjects.find(s => s.id === selectedSubject);
  const currentMode = studyModes.find(m => m.id === studyMode);

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      {/* Animated Background (grayscale) */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="bg-orb absolute top-20 left-10 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="bg-orb absolute bottom-20 right-10 w-[32rem] h-[32rem] bg-white/10 rounded-full blur-3xl"></div>
        <div className="bg-orb absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] bg-white/5 rounded-full blur-3xl"></div>
      </div>

      {/* Sidebar */}
      <aside className="w-80 bg-white/5 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col gap-6 overflow-y-auto relative z-10 animate-[slideInLeft_0.5s_ease-out]">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-300 to-white flex items-center justify-center text-2xl text-black">
            <HiOutlineSparkles />
          </div>
          <div>
            <h2 className="text-lg font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Study AI
            </h2>
            <p className="text-xs text-gray-500">Your Learning Companion</p>
          </div>
        </div>

        {/* Subject Selection */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Subject
          </h3>
          <div className="space-y-2">
            {subjects.map(subject => (
              <button
                key={subject.id}
                onClick={() => setSelectedSubject(subject.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  selectedSubject === subject.id
                    ? 'bg-gradient-to-r from-gray-200 to-white shadow-lg shadow-white/10 text-black'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20'
                }`}
              >
                <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                  <subject.Icon />
                </span>
                <span className={`font-semibold text-sm ${selectedSubject === subject.id ? 'text-black' : 'text-gray-300'}`}>
                  {subject.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Study Mode Selection */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Study Mode
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {studyModes.map(mode => (
              <button
                key={mode.id}
                onClick={() => setStudyMode(mode.id)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300 ${
                  studyMode === mode.id
                    ? 'bg-white/20 border-2 border-white/40 shadow-lg shadow-white/10'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10'
                }`}
              >
                <span className="text-2xl">{mode.icon}</span>
                <div className="text-center">
                  <div className="text-xs font-bold text-white">{mode.name}</div>
                  <div className="text-[10px] text-gray-400">{mode.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Pro Tip */}
        <div className="mt-auto p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
          <div className="flex items-start gap-2">
            <span className="text-xl">💡</span>
            <div>
              <p className="text-xs font-bold text-purple-300 mb-1">Pro Tip</p>
              <p className="text-xs text-gray-300 leading-relaxed">
                Be specific with your questions for better, more detailed answers!
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative z-10">
        {/* Header */}
        <header className="px-8 py-5 bg-white/5 backdrop-blur-xl border-b border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent mb-2">
                AI Study Assistant
              </h2>
              <div className="flex gap-3 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-gray-300 to-white text-black flex items-center gap-1.5`}>
                  <span>{currentSubject?.Icon ? <currentSubject.Icon /> : null}</span>
                  {currentSubject?.name}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/20 flex items-center gap-1.5">
                  <span>{currentMode?.Icon ? <currentMode.Icon /> : null}</span>
                  {currentMode?.name} Mode
                </span>
              </div>
            </div>
            {/* RAG controls + Status */}
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-gray-300">
                <input type="checkbox" checked={useRag} onChange={(e) => setUseRag(e.target.checked)} className="accent-purple-500" />
                Use my notes
              </label>
              <button onClick={() => setShowAddNotes(true)} className="px-3 py-2 rounded-lg text-xs bg-white/10 border border-white/20 hover:bg-white/20 transition-all">
                Add notes
              </button>
              <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-green-500/20 border border-green-500/30">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[11px] font-semibold text-green-300">Online</span>
              </div>
            </div>
          </div>
        </header>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
          {/* Study Tools */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-2">
            {tools.map(tool => (
              <button
                key={tool.id}
                onClick={() => setInput(tool.prompt)}
                className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/40 transition-all"
              >
                <tool.Icon className="text-lg opacity-80 group-hover:opacity-100" />
                <span className="text-xs text-gray-300 group-hover:text-white font-medium">{tool.name}</span>
              </button>
            ))}
          </div>

          {/* Quick Actions - Show only on first message */}
          {messages.length === 1 && (
            <div className="animate-[fadeInUp_0.6s_ease-out]">
              <p className="text-sm text-gray-400 mb-4">Quick Actions:</p>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(action.text)}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 group"
                  >
                    <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                      <action.Icon />
                    </span>
                    <span className="text-sm font-medium text-gray-300 text-left">{action.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-4 animate-[fadeInUp_0.4s_ease-out] ${
                message.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-xl ${
                message.role === 'assistant'
                  ? 'bg-gradient-to-br from-gray-300 to-white text-black'
                  : 'bg-gradient-to-br from-gray-600 to-gray-400'
              }`}>
                {message.role === 'assistant' ? <HiOutlineSparkles /> : <HiOutlineUser />}
              </div>

              {/* Message Content */}
              <div className={`flex-1 max-w-3xl ${message.role === 'user' ? 'items-end' : ''}`}>
                <div className={`p-4 rounded-2xl backdrop-blur-sm ${
                  message.role === 'user'
                    ? 'bg-gradient-to-br from-gray-700/30 to-gray-500/30 border border-white/10 ml-auto'
                    : message.isError
                    ? 'bg-red-500/10 border border-red-500/30'
                      : 'bg-white/5 border border-white/10'
                }`}>
                  <div className="text-sm text-gray-100 leading-relaxed whitespace-pre-wrap">
                    {message.content.split('\n').map((line, i) => (
                      <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-4 animate-[fadeInUp_0.4s_ease-out]">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl">
                <HiOutlineSparkles />
              </div>
              <div className="flex-1">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500 animate-bounce"></div>
                    <div className="w-2 h-2 rounded-full bg-pink-500 animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="px-8 py-5 bg-white/5 backdrop-blur-xl border-t border-white/10">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-3 items-end p-3 rounded-2xl bg-white/10 border border-white/20 focus-within:border-purple-500/50 focus-within:shadow-lg focus-within:shadow-purple-500/20 transition-all duration-300">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about your studies..."
                className="flex-1 bg-transparent border-none text-white placeholder-gray-400 resize-none outline-none text-sm max-h-32"
                rows="1"
                disabled={isLoading}
              />
              {/* Mode/Subject context pill */}
              <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-xs text-gray-300">
                <span className="opacity-70">{currentSubject?.name}</span>
                <span className="opacity-40">•</span>
                <span className="opacity-70">{currentMode?.name}</span>
                {getToken() && (
                  <>
                    <span className="opacity-40">•</span>
                    <span className="opacity-70">Using personal key</span>
                  </>
                )}
              </div>
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 2L9 11M18 2L12 18L9 11M18 2L2 8L9 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <p className="text-xs text-gray-500 text-center mt-3">
              Press <kbd className="px-2 py-0.5 rounded bg-white/10 border border-white/20 text-gray-300">Enter</kbd> to send • 
              <kbd className="px-2 py-0.5 rounded bg-white/10 border border-white/20 text-gray-300 ml-1">Shift + Enter</kbd> for new line
            </p>
          </div>
        </div>
      {showAddNotes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-2xl rounded-2xl bg-black/90 border border-white/15 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Add notes to your knowledge base</h3>
            <div className="grid gap-3">
              <input
                value={notesTitle}
                onChange={(e) => setNotesTitle(e.target.value)}
                placeholder="Title (optional)"
                className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none"
              />
              <textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Paste your notes or study material here..."
                rows="10"
                className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder-gray-400 outline-none resize-y"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowAddNotes(false)} className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-sm hover:bg-white/20">Cancel</button>
              <button onClick={handleIndexNotes} className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-sm font-semibold hover:from-purple-500 hover:to-pink-500">Index notes</button>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  );
};

export default StudyAI;
