'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.join(process.cwd(), 'backend', 'data');
const INDEX_PATH = path.join(DATA_DIR, 'rag_index.json');

function loadIndex() {
  try {
    if (!fs.existsSync(INDEX_PATH)) return { chunks: [] };
    const raw = fs.readFileSync(INDEX_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { chunks: [] };
  }
}

function saveIndex(index) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2));
}

module.exports = { loadIndex, saveIndex };


