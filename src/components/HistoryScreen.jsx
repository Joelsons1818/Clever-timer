import React, { useEffect, useState } from 'react';
import { changesFromCoffee, changesFromRatio, changesFromWater } from '../utils/recipeCalculations';

const HistoryScreen = ({ onBack, onDelete, onUpdate, onUseRecipe, onRefresh }) => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('clever_logs');
        if (saved) {
            setLogs(JSON.parse(saved).reverse()); // Newest first
        }
    }, []);

    const handleRefresh = async () => {
        setLoading(true);
        try {
            await onRefresh();
            const saved = localStorage.getItem('clever_logs');
            if (saved) {
                setLogs(JSON.parse(saved).reverse());
            }
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (isoString) => {
        return new Date(isoString).toLocaleDateString() + ' ' +
            new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatRatio = (log) => {
        const savedRatio = Number(log.ratio);
        const calculatedRatio = Number(log.coffee) > 0
            ? Number(log.water) / Number(log.coffee)
            : 16;
        return (savedRatio || calculatedRatio).toFixed(1);
    };

    const deleteLog = (id) => {
        if (confirm('Delete this log?')) {
            const updated = logs.filter((log) => log.id !== id);
            setLogs(updated);
            onDelete(id, updated);
        }
    };

    const startEditing = (log) => {
        const duration = Number(log.duration) || 140;
        setEditingId(log.id);
        setDraft({
            ...log,
            ratio: Number(log.ratio) || Number(formatRatio(log)),
            minutes: Math.floor(duration / 60),
            seconds: duration % 60,
            notes: log.notes || '',
        });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setDraft(null);
    };

    const updateDraft = (field, value) => {
        setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
    };

    const updateRecipeDraft = (getChanges) => {
        setDraft((currentDraft) => ({ ...currentDraft, ...getChanges(currentDraft) }));
    };

    const saveEdit = async () => {
        if (saving || !draft) return;
        setSaving(true);

        const { minutes, seconds, ...recipeDraft } = draft;
        const updatedLog = {
            ...recipeDraft,
            water: Number(draft.water),
            coffee: Number(draft.coffee),
            ratio: Number(draft.ratio),
            temp: Number(draft.temp),
            duration: ((parseInt(minutes) || 0) * 60) + (parseInt(seconds) || 0),
        };

        try {
            await onUpdate(editingId, updatedLog);
            setLogs((currentLogs) => currentLogs.map((log) =>
                log.id === editingId ? updatedLog : log
            ));
            cancelEditing();
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="card history-card">
            <div className="header-row">
                <h2>Brew History</h2>
                <div className="history-header-actions">
                    {editingId === null && (
                        <button
                            className="btn-icon"
                            onClick={handleRefresh}
                            disabled={loading}
                            aria-label="Refresh history"
                            title="Refresh history"
                        >
                            {loading ? '⏳' : '🔄'}
                        </button>
                    )}
                    <button
                        className="btn-icon btn-close-history"
                        onClick={onBack}
                        aria-label="Close history"
                        title="Close history"
                    >
                        ×
                    </button>
                </div>
            </div>

            <div className="log-list">
                {logs.length === 0 ? (
                    <p className="empty-msg">No brews recorded yet.</p>
                ) : (
                    logs.map((log) => (
                        <div key={log.id} className="log-item">
                            {editingId === log.id ? (
                                <div className="history-edit-form">
                                    <div className="history-edit-toolbar">
                                        <strong>Edit recipe</strong>
                                        <div className="history-edit-actions">
                                            <button className="btn-history-action primary" onClick={saveEdit} disabled={saving}>
                                                {saving ? 'Saving...' : 'Save'}
                                            </button>
                                            <button className="btn-history-action" onClick={cancelEditing} disabled={saving}>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>

                                    <div className="input-group">
                                        <label>Coffee Name</label>
                                        <input
                                            type="text"
                                            value={draft.coffeeName || ''}
                                            onChange={(event) => updateDraft('coffeeName', event.target.value)}
                                            disabled={saving}
                                        />
                                    </div>

                                    <div className="row">
                                        <div className="input-group">
                                            <label>Water (ml)</label>
                                            <input
                                                type="number"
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
                                            <label>Ratio</label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                value={draft.ratio}
                                                onChange={(event) => updateRecipeDraft((currentDraft) =>
                                                    changesFromRatio(event.target.value, currentDraft.water)
                                                )}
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
                                                value={draft.grind || ''}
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

                                    <div className="input-group history-notes-field">
                                        <label>What did you think of the coffee?</label>
                                        <textarea
                                            rows="3"
                                            placeholder="Flavor, aroma, body, acidity..."
                                            value={draft.notes}
                                            onChange={(event) => updateDraft('notes', event.target.value)}
                                            disabled={saving}
                                        />
                                    </div>

                                </div>
                            ) : (
                                <>
                                    <div className="log-header">
                                        <span className="log-date">{formatDate(log.date)}</span>
                                        <span className="log-coffee">{log.coffeeName}</span>
                                    </div>
                                    <div className="log-details">
                                        <span>💧 {log.water}ml</span>
                                        <span>🫘 {log.coffee}g</span>
                                        <span>⚖️ 1:{formatRatio(log)}</span>
                                        <span>🌡️ {log.temp}°C</span>
                                        <span>⚙️ {log.grind}</span>
                                    </div>
                                    {log.notes ? (
                                        <div className="log-notes">&ldquo;{log.notes}&rdquo;</div>
                                    ) : (
                                        <div className="log-notes empty-note">No tasting notes yet.</div>
                                    )}
                                    <div className="history-item-actions">
                                        <button className="btn-history-action" onClick={() => startEditing(log)}>
                                            Edit
                                        </button>
                                        <button className="btn-history-action primary" onClick={() => onUseRecipe(log)}>
                                            Use recipe
                                        </button>
                                        <button
                                            className="btn-history-action danger"
                                            onClick={() => deleteLog(log.id)}
                                            aria-label={`Delete ${log.coffeeName || 'brew'}`}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default HistoryScreen;
