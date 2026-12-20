const visitorIdStorageKey = 'valorantVisitorId';

function generateVisitorId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
    }

    return `visitor-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function ensureVisitorId() {
    try {
        let visitorId = localStorage.getItem(visitorIdStorageKey);
        if (!visitorId) {
            visitorId = generateVisitorId();
            localStorage.setItem(visitorIdStorageKey, visitorId);
        }
    } catch (error) {
        console.error('Could not save visitor ID in local storage:', error);
    }
}

ensureVisitorId();
