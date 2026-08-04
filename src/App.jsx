import React, { useState, useEffect } from 'react'
import Calculator from './components/Calculator'
import TimerDisplay from './components/TimerDisplay'
import ReviewScreen from './components/ReviewScreen'
import HistoryScreen from './components/HistoryScreen'
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import './index.css'
import { getLogs, saveLog, syncLogs, deleteLog, updateLog } from './utils/api';

const DEFAULT_RECIPE = {
  water: 400,
  coffee: 25,
  ratio: 16,
  temp: 96,
  grind: 100,
  duration: 140,
  lastEdited: 'water',
};

const loadSavedRecipe = () => {
  try {
    const saved = localStorage.getItem('clever_recipe');
    return saved ? { ...DEFAULT_RECIPE, ...JSON.parse(saved) } : DEFAULT_RECIPE;
  } catch (error) {
    console.error('Unable to load the saved recipe:', error);
    return DEFAULT_RECIPE;
  }
};

function App() {
  const [mode, setMode] = useState('setup'); // setup | timer | review | history
  const [recipe, setRecipe] = useState(loadSavedRecipe);

  const updateRecipe = (updates) => {
    setRecipe((currentRecipe) => {
      const nextRecipe = { ...currentRecipe, ...updates };
      localStorage.setItem('clever_recipe', JSON.stringify(nextRecipe));
      return nextRecipe;
    });
  };

  const refreshLogs = async () => {
    const serverLogs = await getLogs();
    if (serverLogs && serverLogs.length > 0) {
      localStorage.setItem('clever_logs', JSON.stringify(serverLogs));
      return serverLogs; // Return so caller can know it finished
    } else {
      // If server is empty but we have local logs, sync them up?
      // Ideally we should do a merge, but for now let's trust server if it has data.
      // Or if server is empty, maybe we push our local logs there?
      const local = localStorage.getItem('clever_logs');
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed.length > 0) {
          await syncLogs(parsed);
        }
      }
    }
    return [];
  };

  // Load logs from server on startup
  useEffect(() => {
    refreshLogs();
  }, []);

  // Start Timer
  const handleStart = (data) => {
    updateRecipe(data);
    setMode('timer');
  };

  // Quick Log -> Go directly to Review
  const handleQuickLog = (data) => {
    updateRecipe(data);
    setMode('review');
  };

  // Save Log -> Back to Setup
  const handleSaveLog = async (logData) => {
    // 1. Save to local (optimistic update)
    const existing = localStorage.getItem('clever_logs');
    const logs = existing ? JSON.parse(existing) : [];
    logs.push(logData);
    localStorage.setItem('clever_logs', JSON.stringify(logs));

    // 2. Save to server
    await saveLog(logData);

    updateRecipe({
      water: logData.water,
      coffee: logData.coffee,
      ratio: logData.ratio,
      temp: logData.temp,
      grind: logData.grind,
      duration: logData.duration,
      lastEdited: 'water',
    });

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

  const handleDeleteLog = async (id) => {
    // 1. Update local storage (HistoryScreen passes the updated list reversed, so we need to be careful)
    // Actually, HistoryScreen passes 'updated' which is the filtered list of what is currently shown.
    // Let's just trust what HistoryScreen gives us OR re-filter ourselves to be safe.

    // Safer: Filter from current local storage
    const existing = localStorage.getItem('clever_logs');
    if (existing) {
      const logs = JSON.parse(existing);
      const newLogs = logs.filter(l => l.id !== id);
      localStorage.setItem('clever_logs', JSON.stringify(newLogs));
    }

    // 2. Call API to delete from Google Sheet
    await deleteLog(id);
  };

  const handleUpdateLog = async (id, updatedLog) => {
    const existing = localStorage.getItem('clever_logs');
    const logs = existing ? JSON.parse(existing) : [];
    const updatedLogs = logs.map((log) => log.id === id ? updatedLog : log);
    localStorage.setItem('clever_logs', JSON.stringify(updatedLogs));

    await updateLog(id, updatedLog);
  };

  const handleUseRecipe = (log) => {
    const water = Number(log.water) || DEFAULT_RECIPE.water;
    const coffee = Number(log.coffee) || DEFAULT_RECIPE.coffee;
    const savedRatio = Number(log.ratio);
    const calculatedRatio = coffee > 0 ? water / coffee : DEFAULT_RECIPE.ratio;

    updateRecipe({
      water,
      coffee,
      ratio: savedRatio || calculatedRatio,
      temp: Number(log.temp) || DEFAULT_RECIPE.temp,
      grind: log.grind ?? DEFAULT_RECIPE.grind,
      duration: Number(log.duration) || DEFAULT_RECIPE.duration,
      lastEdited: 'water',
    });
    setMode('setup');
  };

  return (
    <div className="app-container">
      {mode === 'setup' && (
        <Calculator
          recipe={recipe}
          onRecipeChange={updateRecipe}
          onResetRecipe={() => updateRecipe(DEFAULT_RECIPE)}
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
        <HistoryScreen
          onBack={() => setMode('setup')}
          onDelete={handleDeleteLog}
          onUpdate={handleUpdateLog}
          onUseRecipe={handleUseRecipe}
          onRefresh={refreshLogs}
        />
      )}

      <Analytics />
      <SpeedInsights />
    </div>
  );
}

export default App;
