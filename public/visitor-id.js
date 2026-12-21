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

function getSavedSkinsEndpoint() {
    const visitorId = localStorage.getItem(visitorIdStorageKey);
    if (!visitorId) {
        throw new Error('Visitor ID is missing from local storage');
    }

    return `/api/saved-skins/${encodeURIComponent(visitorId)}`;
}

window.savedSkinStorage = {
    async load() {
        const response = await fetch(getSavedSkinsEndpoint());
        if (!response.ok) {
            throw new Error(`Unable to load saved skins (${response.status})`);
        }

        const result = await response.json();
        if (!result || !Array.isArray(result.skinIds) ||
            result.skinIds.some(skinId => typeof skinId !== 'string')) {
            throw new Error('Saved skin response has an invalid format');
        }

        return result.skinIds;
    },
    async add(skinUuid) {
        const response = await fetch(getSavedSkinsEndpoint(), {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({skinUuid})
        });
        if (!response.ok) {
            throw new Error(`Unable to save skin (${response.status})`);
        }
    },
    async remove(skinUuid) {
        const response = await fetch(
            `${getSavedSkinsEndpoint()}/${encodeURIComponent(skinUuid)}`,
            {method: 'DELETE'}
        );
        if (!response.ok) {
            throw new Error(`Unable to remove saved skin (${response.status})`);
        }
    }
};
