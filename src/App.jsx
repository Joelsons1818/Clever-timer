import React, { useState } from 'react'
import Calculator from './components/Calculator'
import TimerDisplay from './components/TimerDisplay'
import ReviewScreen from './components/ReviewScreen'
import HistoryScreen from './components/HistoryScreen'
import './index.css'

function App() {
  const [mode, setMode] = useState('setup'); // setup | timer | review | history
  const [recipe, setRecipe] = useState({ water: 500, coffee: 32.5, temp: 96, grind: 20, duration: 140 });

  // Start Timer
  const handleStart = (data) => {
    setRecipe(data);
    setMode('timer');
  };

  // Quick Log -> Go directly to Review
  const handleQuickLog = (data) => {
    setRecipe(data);
    setMode('review');
  };

  // Save Log -> Back to Setup
  const handleSaveLog = (logData) => {
    const existing = localStorage.getItem('clever_logs');
    const logs = existing ? JSON.parse(existing) : [];
    logs.push(logData);
    localStorage.setItem('clever_logs', JSON.stringify(logs));
    setMode('setup');
  };



  const handleFinish = () => {
    setMode('review');
    // Keep screen awake during review? Maybe. 
    // Or let it sleep. Let's keep it awake until they save/skip.
  };

  const handleSkip = () => {
    setMode('setup');
  };

  return (
    <div className="app-container">
      {mode === 'setup' && (
        <Calculator
          onStart={handleStart}
          onQuickLog={handleQuickLog}
          onHistory={() => setMode('history')}
        />
      )}

      {mode === 'timer' && (
        <TimerDisplay
          recipe={recipe}
          onReset={() => setMode('setup')}
          onFinish={handleFinish}
        />
      )}

      {mode === 'review' && (
        <ReviewScreen
          recipe={recipe}
          onSave={handleSaveLog}
          onSkip={handleSkip}
        />
      )}

      {mode === 'history' && (
        <HistoryScreen onBack={() => setMode('setup')} />
      )}

      <div className="app-footer">
        Created by Daniel Joelsons
      </div>
    </div>
  );
}

export default App;
