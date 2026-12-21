// Prices are maintained locally because the skin API does not include them.
const skinPricesByTier = new Map([
    ['Select Edition', '875 VP'],
    ['Deluxe Edition', '1,275 VP'],
    ['Premium Edition', '1,775 VP'],
    ['Ultra Edition', 'Varies'],
    ['Exclusive Edition', 'Varies']
]);

// Fetch skin and tier data, then show the list or the skin selected by ?skin=UUID.
async function fetchData() {
    try {
        const [skinsResponse, tiersResponse] = await Promise.all([
            fetch('https://valorant-api.com/v1/weapons/skins'),
            fetch('https://valorant-api.com/v1/contenttiers')
        ]);
        if (!skinsResponse.ok || !tiersResponse.ok) {
            throw new Error('Unable to fetch skin or content tier data');
        }

        const [skinsData, tiersData] = await Promise.all([
            skinsResponse.json(),
            tiersResponse.json()
        ]);
        const skins = skinsData.data; 
        // Index tiers by UUID so each skin's tier can be found quickly.
        const tiersByUuid = new Map(tiersData.data.map(tier => [tier.uuid, tier]));
        // The skin UUID in the query string selects the detail view.
        const selectedUuid = new URLSearchParams(window.location.search).get('skin');
        const selectedSkin = skins.find(skin => skin.uuid === selectedUuid);
        document.getElementById('skin-search-container').hidden = Boolean(selectedUuid);

        if (selectedUuid) {
            if (selectedSkin) {
                displaySkinDetails(selectedSkin, tiersByUuid);
            } else {
                displayNotFound();
            }
        } else {
            displaySkins(skins);
        }
    } catch (error) {
        console.error('Error fetching skin data:', error);
        document.getElementById('skin-grid').textContent = 'Unable to load skins right now.';
    }
}

fetchData();

// Filter the list as the user types a weapon or skin name.
function displaySkins(skins) {
    const searchInput = document.getElementById('skin-search');
    const renderFilteredSkins = () => {
        const query = searchInput.value.trim().toLowerCase();
        const filteredSkins = skins.filter(skin =>
            (skin.displayName || '').toLowerCase().includes(query)
        );
        displaySkinCards(filteredSkins);
    };

    searchInput.addEventListener('input', renderFilteredSkins);
    renderFilteredSkins();
}

// Build clickable cards that open the matching skin's detail URL.
function displaySkinCards(skins) {
    const skinContainer = document.getElementById('skin-grid');
    skinContainer.replaceChildren();

    if (skins.length === 0) {
        const message = document.createElement('p');
        message.classList.add('skin-empty-state');
        message.textContent = 'No skins match your search.';
        skinContainer.appendChild(message);
        return;
    }

    skins.forEach(skin => {
        const skinElement = document.createElement('a');
        skinElement.classList.add('skin', 'skin-link');
        skinElement.href = `?skin=${encodeURIComponent(skin.uuid)}`;
        const skinName = skin.displayName || 'Unnamed skin';
        const nameElement = document.createElement('h3');
        nameElement.textContent = skinName;
        skinElement.appendChild(nameElement);

        if (skin.displayIcon) {
            const imageElement = document.createElement('img');
            imageElement.src = skin.displayIcon;
            imageElement.alt = skinName;
            skinElement.appendChild(imageElement);
        }

        skinContainer.appendChild(skinElement);
    });
}

// Fill the HTML templates with the selected skin, tier, price, and chromas.
function displaySkinDetails(skin, tiersByUuid) {
    const skinContainer = document.getElementById('skin-grid');
    const skinName = skin.displayName || 'Unnamed skin';
    // Clone the template so the HTML layout stays separate from API data.
    const detail = document.getElementById('skin-detail-template').content.cloneNode(true);
    detail.querySelector('[data-skin-name]').textContent = skinName;

    const imageElement = detail.querySelector('[data-skin-image]');
    if (skin.displayIcon) {
        imageElement.src = skin.displayIcon;
        imageElement.alt = skinName;
    } else {
        imageElement.remove();
    }

    configureSaveButton(detail, skin);

    // The skin API gives a tier UUID; the separate tier map provides its name.
    const tier = tiersByUuid.get(skin.contentTierUuid);
    detail.querySelector('[data-skin-tier]').textContent =
        tier ? tier.displayName : 'Unknown';
    detail.querySelector('[data-skin-price]').textContent =
        tier ? skinPricesByTier.get(tier.displayName) || 'Varies' : 'Unknown';

    const chromasGrid = detail.querySelector('[data-skin-chromas]');
    const chromaTemplate = document.getElementById('chroma-template');
    (skin.chromas || []).forEach(chroma => {
        const chromaElement = chromaTemplate.content.cloneNode(true);
        chromaElement.querySelector('[data-chroma-name]').textContent =
            chroma.displayName || 'Unnamed chroma';

        const chromaImage = chromaElement.querySelector('[data-chroma-image]');
        // Some chromas have only a full-render image instead of a display icon.
        const chromaImageUrl = chroma.displayIcon || chroma.fullRender;
        if (chromaImageUrl) {
            chromaImage.src = chromaImageUrl;
            chromaImage.alt = chroma.displayName || 'Skin chroma';
        } else {
            chromaImage.remove();
        }

        chromasGrid.appendChild(chromaElement);
    });

    skinContainer.replaceChildren(detail);
}

// Load the saved state and persist changes through the server.
async function configureSaveButton(detail, skin) {
    const button = detail.querySelector('[data-save-skin]');
    const status = detail.querySelector('[data-save-status]');

    button.disabled = true;
    try {
        const savedSkinIds = new Set(await window.savedSkinStorage.load());
        const updateButton = () => {
            const isSaved = savedSkinIds.has(skin.uuid);
            button.textContent = isSaved ? 'Remove from saved' : 'Save skin';
            button.setAttribute('aria-pressed', String(isSaved));
        };

        updateButton();
        button.disabled = false;
        button.addEventListener('click', async () => {
            const wasSaved = savedSkinIds.has(skin.uuid);
            button.disabled = true;
            try {
                if (wasSaved) {
                    await window.savedSkinStorage.remove(skin.uuid);
                    savedSkinIds.delete(skin.uuid);
                } else {
                    await window.savedSkinStorage.add(skin.uuid);
                    savedSkinIds.add(skin.uuid);
                }
                status.textContent = '';
                updateButton();
            } catch (error) {
                console.error('Unable to update saved skins:', error);
                status.textContent = 'Could not update saved skins. Check the server connection.';
            } finally {
                button.disabled = false;
            }
        });
    } catch (error) {
        console.error('Unable to load saved skins:', error);
        button.disabled = true;
        status.textContent = 'Saved skins are unavailable because the server could not be reached.';
    }
}

// Give the user a way back when the URL contains an unknown skin UUID.
function displayNotFound() {
    const skinContainer = document.getElementById('skin-grid');
    const notFoundElement = document.createElement('div');
    notFoundElement.classList.add('skin-not-found');

    const message = document.createElement('p');
    message.textContent = 'Skin not found.';
    notFoundElement.appendChild(message);

    const backLink = document.createElement('a');
    backLink.classList.add('back-link');
    backLink.href = 'mainpage.html';
    backLink.textContent = 'Back to all skins';
    notFoundElement.appendChild(backLink);

    skinContainer.replaceChildren(notFoundElement);
}