import React, { useState, useEffect } from 'react';

const HistoryScreen = ({ onBack }) => {
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        const saved = localStorage.getItem('clever_logs');
        if (saved) {
            setLogs(JSON.parse(saved).reverse()); // Newest first
        }
    }, []);

    const formatDate = (isoString) => {
        return new Date(isoString).toLocaleDateString() + ' ' +
            new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const deleteLog = (id) => {
        if (confirm('Delete this log?')) {
            const updated = logs.filter(l => l.id !== id);
            setLogs(updated);
            localStorage.setItem('clever_logs', JSON.stringify(updated.reverse())); // Store chronological
        }
    }

    return (
        <div className="card history-card">
            <div className="header-row">
                <h2>Brew History</h2>
                <button className="btn-icon" onClick={onBack}>✖️</button>
            </div>

            <div className="log-list">
                {logs.length === 0 ? (
                    <p className="empty-msg">No brews recorded yet.</p>
                ) : (
                    logs.map(log => (
                        <div key={log.id} className="log-item">
                            <div className="log-header">
                                <span className="log-date">{formatDate(log.date)}</span>
                                <span className="log-coffee">{log.coffeeName}</span>
                            </div>
                            <div className="log-details">
                                <span>💧 {log.water}ml</span>
                                <span>🫘 {log.coffee}g</span>
                                <span>🌡️ {log.temp}°C</span>
                                <span>⚙️ {log.grind}</span>
                            </div>
                            {log.notes && <div className="log-notes">"{log.notes}"</div>}
                            <button className="btn-mini-delete" onClick={() => deleteLog(log.id)}>🗑️</button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default HistoryScreen;
