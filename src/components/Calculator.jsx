import React, { useState } from 'react';

const Calculator = ({ recipe, onRecipeChange, onResetRecipe, onStart, onQuickLog, onHistory }) => {
    const DEFAULT_RATIO = 16;
    const MIN_RATIO = 12;
    const MAX_RATIO = 18;
    const water = recipe.water;
    const coffee = recipe.coffee;
    const ratio = Number(recipe.ratio) || DEFAULT_RATIO;
    const temp = recipe.temp;
    const grind = recipe.grind;
    const lastEdited = recipe.lastEdited || 'water';
    const [minutes, setMinutes] = useState(() => Math.floor((Number(recipe.duration) || 140) / 60));
    const [seconds, setSeconds] = useState(() => (Number(recipe.duration) || 140) % 60);

    const updateDuration = (nextMinutes, nextSeconds) => {
        const min = parseInt(nextMinutes) || 0;
        const sec = parseInt(nextSeconds) || 0;
        onRecipeChange({ duration: (min * 60) + sec });
    };

    const handleWaterChange = (e) => {
        const val = parseFloat(e.target.value);
        const updates = { water: Number.isNaN(val) ? '' : val, lastEdited: 'water' };
        if (!isNaN(val)) {
            const c = val / ratio;
            updates.coffee = Math.round(c * 2) / 2;
        }
        onRecipeChange(updates);
    };

    const handleCoffeeChange = (e) => {
        const val = parseFloat(e.target.value);
        const updates = { coffee: Number.isNaN(val) ? '' : val, lastEdited: 'coffee' };
        if (!isNaN(val)) {
            const w = val * ratio;
            updates.water = Math.round(w / 5) * 5;
        }
        onRecipeChange(updates);
    };

    const handleRatioChange = (e) => {
        const sliderValue = parseFloat(e.target.value);
        const newRatio = MIN_RATIO + MAX_RATIO - sliderValue;
        const updates = { ratio: newRatio };

        if (lastEdited === 'coffee' && !isNaN(coffee)) {
            const w = coffee * newRatio;
            updates.water = Math.round(w / 5) * 5;
        } else if (!isNaN(water)) {
            const c = water / newRatio;
            updates.coffee = Math.round(c * 2) / 2;
        }
        onRecipeChange(updates);
    };

    const getSliderValue = () => MIN_RATIO + MAX_RATIO - ratio;

    const handleTempChange = (e) => {
        let val = parseFloat(e.target.value);
        if (val > 100) val = 100;
        onRecipeChange({ temp: Number.isNaN(val) ? '' : val });
    };

    // Calculate duration in seconds
    const getTotalSeconds = () => {
        const min = parseInt(minutes) || 0;
        const sec = parseInt(seconds) || 0;
        return (min * 60) + sec;
    };

    const handleStart = () => {
        // Pass to App to handle Audio Unlock & Video Play (Must be synchronous in event bubbling)
        onStart({ water, coffee, ratio, temp, grind, duration: getTotalSeconds() });
    };

    const handleReset = () => {
        setMinutes(2);
        setSeconds(20);
        onResetRecipe();
    };

    return (
        <div className="card setup-card">
            <div className="header-row">
                <h2>Clever Dripper</h2>
                <div className="setup-header-actions">
                    <button className="btn-icon" onClick={() => onQuickLog({ water, coffee, ratio, temp, grind, duration: getTotalSeconds() })} title="Quick Log">
                        📝
                    </button>
                    <button className="btn-icon" onClick={onHistory} title="History">
                        📜
                    </button>
                    <button className="btn-icon btn-reset-header" onClick={handleReset} title="Reset to defaults" aria-label="Reset to defaults">
                        ↺
                    </button>
                </div>
            </div>

            <div className="row water-coffee-row">
                {/* Water */}
                <div className="input-group">
                    <label>Water (ml)</label>
                    <input
                        type="number"
                        inputMode="decimal"
                        pattern="[0-9]*"
                        value={water}
                        onChange={handleWaterChange}
                        step="5"
                    />
                </div>

                {/* Coffee */}
                <div className="input-group">
                    <label>Coffee (g)</label>
                    <input
                        type="number"
                        inputMode="decimal"
                        pattern="[0-9]*"
                        value={coffee}
                        onChange={handleCoffeeChange}
                        step="0.5"
                    />
                </div>
            </div>

            <div className="input-group">
                <label>Ratio ({`1:${ratio.toFixed(1)}`})</label>
                <input
                    type="range"
                    min={MIN_RATIO}
                    max={MAX_RATIO}
                    step="0.1"
                    value={getSliderValue()}
                    onChange={handleRatioChange}
                    className="ratio-slider"
                />
                <div className="ratio-scale">
                    <span>1:18</span>
                    <span>1:15</span>
                    <span>1:12</span>
                </div>
            </div>

            <div className="row">
                {/* Temperature */}
                <div className="input-group">
                    <label>Temp (°C)</label>
                    <input
                        type="number"
                        inputMode="decimal"
                        pattern="[0-9]*"
                        value={temp}
                        onChange={handleTempChange}
                        max="100"
                        placeholder="96"
                    />
                </div>

                {/* Grind */}
                <div className="input-group">
                    <label>Grind</label>
                    <input
                        type="number"
                        inputMode="decimal"
                        pattern="[0-9]*"
                        value={grind}
                            onChange={(e) => onRecipeChange({ grind: e.target.value })}
                            placeholder="100"
                    />
                </div>
            </div>

            {/* Time Input Row */}
            <div className="row">
                <div className="input-group" style={{ flex: 1 }}>
                    <label>Time (Min : Sec)</label>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <input
                            type="number"
                            inputMode="decimal"
                            pattern="[0-9]*"
                            value={minutes}
                            onChange={(e) => {
                                setMinutes(e.target.value);
                                updateDuration(e.target.value, seconds);
                            }}
                            placeholder="2"
                            style={{ textAlign: 'center' }}
                        />
                        <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>:</span>
                        <input
                            type="number"
                            inputMode="decimal"
                            pattern="[0-9]*"
                            value={seconds}
                            onChange={(e) => {
                                setSeconds(e.target.value);
                                updateDuration(minutes, e.target.value);
                            }}
                            placeholder="20"
                            style={{ textAlign: 'center' }}
                        />
                    </div>
                </div>
            </div>

            <div className="controls-col" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <button className="btn-primary" onClick={handleStart}>
                    Start Timer
                </button>
                <div className="app-footer">
                    Created by Daniel Joelsons
                </div>
            </div>
        </div>
    );
};

export default Calculator;
