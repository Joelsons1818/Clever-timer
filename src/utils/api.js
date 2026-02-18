export const API_URL = '/api/logs';

export const getLogs = async () => {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Failed to fetch logs');
        return await res.json();
    } catch (e) {
        console.error('API Error:', e);
        return [];
    }
};

export const saveLog = async (logData) => {
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(logData)
        });
        if (!res.ok) throw new Error('Failed to save log');
        return await res.json();
    } catch (e) {
        console.error('API Save Error:', e);
        return null;
    }
};

export const syncLogs = async (localLogs) => {
    // Basic sync: send local logs to server to merge
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(localLogs) // Send array for bulk
        });
        if (!res.ok) throw new Error('Failed to sync');
        return await res.json();
    } catch (e) {
        console.error('Sync Error:', e);
        return null;
    }
};
