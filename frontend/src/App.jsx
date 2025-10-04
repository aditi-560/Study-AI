import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import StudyAIPage from './pages/StudyAIPage';

function App() {
  return (
    
    <Router>
      <div className="min-h-screen bg-black">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/study-ai" element={<StudyAIPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
