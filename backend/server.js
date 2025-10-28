const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const ENC_SECRET = process.env.ENC_SECRET || 'change-me-any-length';
const MONGO_URI = process.env.MONGO_URI || '';


// CORS (allow production and local dev origins)
const defaultOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'https://study-ai-vert.vercel.app',
  'https://study-ai-4dci.onrender.com',
];
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);
const corsOrigins = allowedOrigins.length ? allowedOrigins : defaultOrigins;
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET','HEAD','PUT','PATCH','POST','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());


let apiKey = process.env.GEMINI_API_KEY || '';


const { embedTextsGemini, cosineSimilarity } = require('./utils/embeddings');
const { loadIndex, saveIndex } = require('./utils/store');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// User store (MongoDB if available, else in-memory)
let UserModel = null;
const userStore = new Map(); // fallback

async function tryConnectMongo() {
  if (!MONGO_URI) return false;
  try {
    const mongoose = require('mongoose');
    await mongoose.connect(MONGO_URI, { dbName: 'study_ai' });
    const userSchema = new mongoose.Schema({
      email: { type: String, unique: true },
      passwordHash: String,
      encKey: String,
      encIv: String,
    }, { timestamps: true });
    UserModel = mongoose.models.User || mongoose.model('User', userSchema);
    console.log('✅ MongoDB connected');
    return true;
  } catch (e) {
    console.log('⚠️ MongoDB not connected:', e.message);
    return false;
  }
}
tryConnectMongo();

// Derive a 32-byte key from ENC_SECRET (handles any length input)
const ENC_KEY = crypto.createHash('sha256').update(ENC_SECRET, 'utf8').digest();

function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENC_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    data: Buffer.concat([encrypted, tag]).toString('base64'),
    iv: iv.toString('base64')
  };
}

function decrypt(payload) {
  const { data, iv } = payload;
  const raw = Buffer.from(data, 'base64');
  const tag = raw.slice(raw.length - 16);
  const enc = raw.slice(0, raw.length - 16);
  const decipher = crypto.createDecipheriv('aes-256-gcm', ENC_KEY, Buffer.from(iv, 'base64'));
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(enc), decipher.final()]);
  return decrypted.toString('utf8');
}

function authMiddleware(req, res, next) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ success:false, error:'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch (e) {
    return res.status(401).json({ success:false, error:'Invalid token' });
  }
}

function chunkText(text, size = 1000, overlap = 200) {
  const chunks = [];
  for (let i = 0; i < text.length; i += (size - overlap)) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

// AI Study Assistant endpoint
app.post('/api/study-ai', async (req, res) => {
  try {
    const { messages, subject, mode } = req.body;

    // Prefer user-provided key when authenticated
    let effectiveKey = apiKey;
    const hdr = req.headers.authorization || '';
    const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
    if (token) {
      try {
        const payload = jwt.verify(token, JWT_SECRET);
        for (const [, user] of userStore) {
          if (user.id === payload.sub && user.encKey && user.encIv) {
            effectiveKey = decrypt({ data: user.encKey, iv: user.encIv });
          }
        }
      } catch {}
    }
    if (!effectiveKey) {
      return res.json({ success:true, response: generateFallbackResponse(messages[messages.length - 1].content, subject, mode) });
    }

    
    const systemPrompt = getSystemPrompt(subject, mode);

    // Build conversation history for Gemini
    const conversationHistory = messages.map(m => {
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      };
    });

    
    conversationHistory.unshift({
      role: 'user',
      parts: [{ text: systemPrompt }]
    });

    
    conversationHistory.splice(1, 0, {
      role: 'model',
      parts: [{ text: 'Understood. I will act as an expert AI tutor according to these instructions.' }]
    });

    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${effectiveKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: conversationHistory,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
          topP: 0.8,
          topK: 10
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'AI service error');
    }

    // Extract the response from Gemini's format
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';

    res.json({
      success: true,
      response: aiResponse
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/configure', (req, res) => {
  const { apiKey: newApiKey } = req.body;
  
  if (newApiKey) {
    apiKey = newApiKey;
    res.json({ success: true, message: 'API key configured successfully' });
  } else {
    res.status(400).json({ success: false, error: 'API key is required' });
  }
});


app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is running',
    hasApiKey: !!apiKey
  });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success:false, error:'Email and password required' });
    const hash = await bcrypt.hash(password, 10);
    let userId;
    if (UserModel) {
      const existing = await UserModel.findOne({ email }).lean();
      if (existing) return res.status(409).json({ success:false, error:'User exists' });
      const created = await UserModel.create({ email, passwordHash: hash });
      userId = created._id.toString();
    } else {
      if (userStore.has(email)) return res.status(409).json({ success:false, error:'User exists' });
      const user = { id: crypto.randomUUID(), email, passwordHash: hash };
      userStore.set(email, user);
      userId = user.id;
    }
    const token = jwt.sign({ sub: userId, email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success:true, token });
  } catch (e) {
    return res.status(500).json({ success:false, error:e.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    let user;
    if (UserModel) {
      user = await UserModel.findOne({ email });
      if (!user) return res.status(401).json({ success:false, error:'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ success:false, error:'Invalid credentials' });
      const token = jwt.sign({ sub: user._id.toString(), email }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({ success:true, token });
    } else {
      user = userStore.get(email);
      if (!user) return res.status(401).json({ success:false, error:'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ success:false, error:'Invalid credentials' });
      const token = jwt.sign({ sub: user.id, email }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({ success:true, token });
    }
  } catch (e) {
    return res.status(500).json({ success:false, error:e.message });
  }
});

// Save/get per-user Gemini API key (encrypted)
app.post('/api/user/key', authMiddleware, async (req, res) => {
  const { apiKey: userKey } = req.body;
  if (!userKey) return res.status(400).json({ success:false, error:'apiKey required' });
  const enc = encrypt(userKey);
  if (UserModel) {
    await UserModel.updateOne({ _id: req.userId }, { encKey: enc.data, encIv: enc.iv });
    return res.json({ success:true });
  } else {
    for (const [, user] of userStore) {
      if (user.id === req.userId) {
        user.encKey = enc.data;
        user.encIv = enc.iv;
        return res.json({ success:true });
      }
    }
    return res.status(404).json({ success:false, error:'User not found' });
  }
});

app.get('/api/user/key', authMiddleware, async (req, res) => {
  if (UserModel) {
    const u = await UserModel.findById(req.userId).lean();
    if (!u) return res.status(404).json({ success:false, error:'User not found' });
    if (!u.encKey || !u.encIv) return res.json({ success:true, apiKey:null });
    const apiKeyPlain = decrypt({ data: u.encKey, iv: u.encIv });
    return res.json({ success:true, apiKey: apiKeyPlain });
  } else {
    for (const [, user] of userStore) {
      if (user.id === req.userId) {
        if (!user.encKey || !user.encIv) return res.json({ success:true, apiKey:null });
        const apiKeyPlain = decrypt({ data: user.encKey, iv: user.encIv });
        return res.json({ success:true, apiKey: apiKeyPlain });
      }
    }
    return res.status(404).json({ success:false, error:'User not found' });
  }
});

// RAG: index notes/documents
app.post('/api/rag/index', async (req, res) => {
  try {
    const { documents } = req.body; 
    if (!Array.isArray(documents) || documents.length === 0) {
      return res.status(400).json({ success: false, error: 'documents required' });
    }

    if (!apiKey) {
      return res.status(400).json({ success: false, error: 'GEMINI_API_KEY not configured' });
    }

    const index = loadIndex();
    const newChunks = [];
    for (const d of documents) {
      const parts = chunkText(d.text || '');
      parts.forEach((p, i) => newChunks.push({
        id: `${d.id || Date.now()}#${i}`,
        text: p,
        meta: { title: d.title || 'Note', source: d.source || 'user' }
      }));
    }

    const vectors = await embedTextsGemini(apiKey, newChunks.map(c => c.text));
    newChunks.forEach((c, i) => c.vector = vectors[i]);

    // upsert by id
    const map = new Map(index.chunks.map(c => [c.id, c]));
    newChunks.forEach(c => map.set(c.id, c));
    index.chunks = Array.from(map.values());
    saveIndex(index);

    return res.json({ success: true, added: newChunks.length });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, error: e.message });
  }
});

// RAG: answer with retrieval-augmented context
app.post('/api/study-ai-rag', async (req, res) => {
  try {
    const { query, subject, mode, topK = 5 } = req.body;
    if (!query) return res.status(400).json({ success: false, error: 'query required' });

    // Compute effective key: prefer user key from JWT
    let effectiveKey = apiKey;
    const hdr = req.headers.authorization || '';
    const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
    if (token) {
      try {
        const payload = jwt.verify(token, JWT_SECRET);
        for (const [, user] of userStore) {
          if (user.id === payload.sub && user.encKey && user.encIv) {
            effectiveKey = decrypt({ data: user.encKey, iv: user.encIv });
          }
        }
      } catch {}
    }
    if (!effectiveKey) {
      return res.json({ success: true, response: 'No API key configured. Add your key in dashboard to use RAG.' });
    }

    const index = loadIndex();
    if (!index.chunks.length) {
      return res.json({ success: true, response: 'No notes indexed yet. Use the Add notes action to upload your material.' });
    }

    const [qVec] = await embedTextsGemini(effectiveKey, [query]);
    const ranked = index.chunks
      .map(c => ({ c, s: cosineSimilarity(qVec, c.vector) }))
      .sort((a, b) => b.s - a.s)
      .slice(0, Math.max(1, Math.min(topK, 10)));

    const context = ranked
      .map(({ c }, i) => `#${i + 1} (${c.meta?.title || 'Note'}):\n${c.text}`)
      .join('\n\n');

    const modeGuides = getModeGuidelines(mode);
    const system = `You are a helpful study tutor. Use ONLY the provided context to answer.
If the answer is not in the context, say you don't know. Cite chunk numbers like [#3]. Subject: ${subject}.\n\n${modeGuides}`;

    const contents = [
      { role: 'user', parts: [{ text: system }] },
      { role: 'model', parts: [{ text: 'OK' }] },
      { role: 'user', parts: [{ text: `Context:\n${context}\n\nQuestion:\n${query}` }] }
    ];

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${effectiveKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, generationConfig: { temperature: 0.5, maxOutputTokens: 800 } })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Gemini error');

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No answer.';
    return res.json({ success: true, response: text, sources: ranked.map(r => r.c.meta) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, error: e.message });
  }
});

function getModeGuidelines(mode) {
  const guides = {
    chat: `Mode: Chat
Respond conversationally and directly to the question. Keep the focus on answering the user's prompt. Do NOT generate quizzes or plans in this mode. If information is missing, ask 1-2 clarifying questions before answering. Keep responses concise but complete.`,
    explain: `Mode: Explain
Always structure your response as:
1) Overview (2-3 sentences)
2) Step-by-step explanation
3) Worked example
4) Common mistakes
5) Quick recap (bullet points)
Prefer plain language, short paragraphs, and clear math/code formatting.`,
    quiz: `Mode: Quiz
Generate a short quiz tailored to the user's topic and level. Default to 5 questions unless the user asked for a number. Prefer multiple-choice when possible (A–D). After presenting questions, instruct the user to reply with their answers so you can grade them. Provide an answer key at the end only if explicitly asked, otherwise wait to grade first.`,
    plan: `Mode: Study Plan
Create a structured plan with:
- Goals and target outcomes
- Diagnostic/assumptions
- Weekly schedule (by week)
- Daily tasks (bullet list)
- Resources (links or resource types)
- Tracking and review checkpoints
Ask for constraints if missing (deadline, hours/day, level). Keep it realistic and time-bound.`
  };
  return guides[mode] || guides.chat;
}

function getSystemPrompt(subject, mode) {
  const basePrompt = "You are an expert AI tutor designed to help students learn effectively. Be encouraging, patient, and educational.";
  
  const subjectPrompts = {
    math: "Specialize in mathematics education. Break down problems step-by-step, explain formulas clearly, and provide practice examples.",
    science: "Specialize in science education. Explain concepts using real-world examples, experiments, and visual descriptions.",
    programming: "Specialize in programming and computer science. Provide clear code examples, explain logic, and suggest best practices.",
    language: "Specialize in language learning. Help with grammar, vocabulary, pronunciation tips, and cultural context.",
    history: "Specialize in history education. Provide context, timelines, cause-and-effect relationships, and historical significance.",
    literature: "Specialize in literature analysis. Discuss themes, characters, literary devices, and historical context.",
    general: "Be a versatile tutor covering multiple subjects with enthusiasm and clarity."
  };

  const modeGuides = getModeGuidelines(mode);

  return `${basePrompt}\n\n${subjectPrompts[subject] || subjectPrompts.general}\n\n${modeGuides}`;
}

function generateFallbackResponse(userMessage, subject, mode) {
  const responses = {
    math: "Let me help you with that math problem! To provide the best assistance, I'll need to understand the specific concept or problem you're working on. Could you share more details?",
    science: "Great science question! Let me break this down for you. [Note: For more detailed and accurate responses, please configure an AI API key in the backend.]",
    programming: "I'd love to help with your coding question! Here's a general approach: First, break down the problem into smaller steps, then tackle each one systematically. What specific programming challenge are you facing?",
    general: "I'm here to help you learn! While I'm running in demo mode without an AI API key, I can still provide general guidance. For the most accurate and detailed help, please configure an OpenAI API key in your backend .env file."
  };

  const modeResponses = {
    quiz: "Quiz mode is ready! I can generate practice questions for you. What specific topic would you like to be quizzed on?",
    plan: "I can help create a study plan! To make it effective, tell me:\n\n1. What subject/topic?\n2. How much time do you have?\n3. What's your current level?\n4. What's your goal?",
    explain: "I'll explain this concept in detail. Let me break it down step by step...\n\n[Note: Configure an AI API key for more comprehensive explanations]",
    chat: responses[subject] || responses.general
  };

  return modeResponses[mode] || responses[subject] || responses.general;
}

app.listen(PORT, () => {
  console.log(`🚀 Study AI Backend running on http://localhost:${PORT}`);
  console.log(`📚 API Key configured: ${apiKey ? 'Yes ✓' : 'No (using fallback responses)'}`);
  if (!apiKey) {
    console.log('💡 Tip: Add GEMINI_API_KEY to your .env file for full AI functionality');
    console.log('🔑 Get your free API key from: https://makersuite.google.com/app/apikey');
  }
});

