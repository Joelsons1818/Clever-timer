import React, { useState } from 'react';
import { changesFromCoffee, changesFromWater, roundCoffee } from '../utils/recipeCalculations';

const ReviewScreen = ({ recipe, onSave, onSkip }) => {
    const [draft, setDraft] = useState({
        coffeeName: '',
        water: recipe.water,
        coffee: recipe.coffee,
        ratio: (Number(recipe.ratio) || 16).toFixed(1),
        temp: recipe.temp,
        grind: recipe.grind || '',
        minutes: Math.floor((Number(recipe.duration) || 140) / 60),
        seconds: (Number(recipe.duration) || 140) % 60,
        notes: '',
    });
    const [saving, setSaving] = useState(false);

    const updateDraft = (field, value) => {
        setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
    };

    const updateRecipeDraft = (getChanges) => {
        setDraft((currentDraft) => ({ ...currentDraft, ...getChanges(currentDraft) }));
    };

    const updateRatio = (value) => {
        if (!/^\d*(\.\d?)?$/.test(value)) return;

        setDraft((currentDraft) => {
            const ratio = Number(value);
            const changes = { ratio: value };
            if (value !== '' && ratio > 0 && Number(currentDraft.water) > 0) {
                changes.coffee = roundCoffee(Number(currentDraft.water) / ratio);
            }
            return { ...currentDraft, ...changes };
        });
    };

    const handleSave = async () => {
        if (saving) return;
        setSaving(true);

        const log = {
            id: Date.now(),
            date: new Date().toISOString(),
            water: Number(draft.water),
            coffee: Number(draft.coffee),
            ratio: Number(draft.ratio),
            temp: Number(draft.temp),
            coffeeName: draft.coffeeName || 'Unknown Coffee',
            grind: draft.grind || 'Medium',
            notes: draft.notes,
            duration: ((parseInt(draft.minutes) || 0) * 60) + (parseInt(draft.seconds) || 0),
        };

        await onSave(log);
    };

    return (
        <div className="card review-card">
            <h2>Brew Complete! ☕</h2>
            <p className="subtitle">Review and adjust the recipe before saving.</p>

            <div className="review-form">
                <div className="input-group">
                    <label>Coffee Name</label>
                    <input
                        type="text"
                        placeholder="e.g. Ethiopia Yirgacheffe"
                        value={draft.coffeeName}
                        onChange={(event) => updateDraft('coffeeName', event.target.value)}
                        disabled={saving}
                    />
                </div>

                <div className="row">
                    <div className="input-group">
                        <label>Water (ml)</label>
                        <input
                            type="number"
                            step="5"
                            value={draft.water}
                            onChange={(event) => updateRecipeDraft((currentDraft) =>
                                changesFromWater(event.target.value, currentDraft.ratio)
                            )}
                            disabled={saving}
                        />
                    </div>
                    <div className="input-group">
                        <label>Coffee (g)</label>
                        <input
                            type="number"
                            step="0.5"
                            value={draft.coffee}
                            onChange={(event) => updateRecipeDraft((currentDraft) =>
                                changesFromCoffee(event.target.value, currentDraft.ratio)
                            )}
                            disabled={saving}
                        />
                    </div>
                </div>

                <div className="row">
                    <div className="input-group">
                        <label>Ratio (1:x)</label>
                        <input
                            type="text"
                            inputMode="decimal"
                            value={draft.ratio}
                            onChange={(event) => updateRatio(event.target.value)}
                            disabled={saving}
                        />
                    </div>
                    <div className="input-group">
                        <label>Temp (°C)</label>
                        <input
                            type="number"
                            max="100"
                            value={draft.temp}
                            onChange={(event) => updateDraft('temp', event.target.value)}
                            disabled={saving}
                        />
                    </div>
                </div>

                <div className="row">
                    <div className="input-group">
                        <label>Grind</label>
                        <input
                            type="text"
                            value={draft.grind}
                            onChange={(event) => updateDraft('grind', event.target.value)}
                            disabled={saving}
                        />
                    </div>
                    <div className="input-group">
                        <label>Time (Min : Sec)</label>
                        <div className="time-input-pair">
                            <input
                                type="number"
                                inputMode="numeric"
                                min="0"
                                value={draft.minutes}
                                onChange={(event) => updateDraft('minutes', event.target.value)}
                                aria-label="Minutes"
                                disabled={saving}
                            />
                            <span>:</span>
                            <input
                                type="number"
                                inputMode="numeric"
                                min="0"
                                max="59"
                                value={draft.seconds}
                                onChange={(event) => updateDraft('seconds', event.target.value)}
                                aria-label="Seconds"
                                disabled={saving}
                            />
                        </div>
                    </div>
                </div>

                <div className="input-group">
                    <label>What did you think of the coffee?</label>
                    <textarea
                        rows="3"
                        placeholder="Flavor, aroma, body, acidity..."
                        value={draft.notes}
                        onChange={(event) => updateDraft('notes', event.target.value)}
                        disabled={saving}
                    />
                </div>

                <button className="btn-primary" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Log'}
                </button>
                <button className="btn-secondary" onClick={onSkip} disabled={saving}>
                    Skip
                </button>
            </div>
        </div>
    );
};

export default ReviewScreen;
