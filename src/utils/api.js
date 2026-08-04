export const API_URL = 'https://script.google.com/macros/s/AKfycbzdRg5O5cfr1lYaulDt5nsuOLYgdruBH1IXakOOhx7Ljs4iZOV22Rh_U7fpoh9g-9Lh/exec';
const IS_LOCAL_PREVIEW = import.meta.env.DEV;

export const getLogs = async () => {
    if (IS_LOCAL_PREVIEW) {
        const saved = localStorage.getItem('clever_logs');
        return saved ? JSON.parse(saved) : [];
    }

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
    if (IS_LOCAL_PREVIEW) return { success: true, local: true, logData };

    try {
        // Use text/plain to avoid CORS Preflight (OPTIONS) which GAS doesn't like
        const res = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify(logData)
        });
        if (!res.ok) throw new Error('Failed to save log');
        return await res.json();
    } catch (e) {
        console.error('API Save Error:', e);
        return null;
    }
};

export const deleteLog = async (id) => {
    if (IS_LOCAL_PREVIEW) return { success: true, local: true, deleted: id };

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify({ action: 'delete', id: id })
        });
        if (!res.ok) throw new Error('Failed to delete log');
        return await res.json();
    } catch (e) {
        console.error('API Delete Error:', e);
        return null;
    }
};

export const updateLog = async (id, logData) => {
    if (IS_LOCAL_PREVIEW) return { success: true, local: true, id, logData };

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify({ ...logData, action: 'update', originalId: id })
        });
        if (!res.ok) throw new Error('Failed to update log');
        const result = await res.json();

        // Compatibility with the previous Apps Script: it saves the edited row
        // as a new entry, then this removes the older copy with the same id.
        if (!result.updated) {
            await deleteLog(id);
        }
        return result;
    } catch (e) {
        console.error('API Update Error:', e);
        return null;
    }
};

export const syncLogs = async (localLogs) => {
    if (IS_LOCAL_PREVIEW) return { success: true, local: true, localLogs };

    // Basic sync: send local logs to server to merge
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify(localLogs)
        });
        if (!res.ok) throw new Error('Failed to sync');
        return await res.json();
    } catch (e) {
        console.error('Sync Error:', e);
        return null;
    }
};
