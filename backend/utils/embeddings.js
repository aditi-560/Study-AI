'use strict';

// Gemini text embeddings helper (text-embedding-004)
// Returns an array of vectors for the given array of texts

async function embedTextsGemini(apiKey, texts) {
  if (!apiKey) throw new Error('GEMINI_API_KEY is required for embeddings');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`;

  const vectors = [];
  for (const text of texts) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: { parts: [{ text }] } })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || 'Embedding request failed');
    }
    const vec = data.embedding?.values;
    if (!Array.isArray(vec)) throw new Error('Invalid embedding response');
    vectors.push(vec);
  }
  return vectors;
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    const ai = a[i];
    const bi = b[i];
    dot += ai * bi;
    na += ai * ai;
    nb += bi * bi;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb) || 1;
  return dot / denom;
}

module.exports = {
  embedTextsGemini,
  cosineSimilarity,
};


