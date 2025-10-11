const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());


let apiKey = process.env.GEMINI_API_KEY || '';


const { embedTextsGemini, cosineSimilarity } = require('./utils/embeddings');
const { loadIndex, saveIndex } = require('./utils/store');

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

    if (!apiKey) {
      // Fallback response when no API key is configured
      return res.json({
        success: true,
        response: generateFallbackResponse(messages[messages.length - 1].content, subject, mode)
      });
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

    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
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

    if (!apiKey) {
      return res.json({ success: true, response: 'No API key configured. Add GEMINI_API_KEY to use RAG.' });
    }

    const index = loadIndex();
    if (!index.chunks.length) {
      return res.json({ success: true, response: 'No notes indexed yet. Use the Add notes action to upload your material.' });
    }

    const [qVec] = await embedTextsGemini(apiKey, [query]);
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

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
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

