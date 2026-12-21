let savedSkinIds = new Set();
let savedSkinData = [];

// Fetches weapon skins, shuffles the slides, and starts the autoplay carousel.
async function loadWeaponSkins() {
    const status = document.getElementById('weapon-skin-status');
    const slides = document.getElementById('weapon-skin-slides');

    try {
        const response = await fetch('https://valorant-api.com/v1/weapons/skins');
        if (!response.ok) {
            throw new Error(`Weapon skins request failed: ${response.status}`);
        }

        const {data: skins} = await response.json();
        initializeSavedSkins(skins);
        renderWeaponSkinCharts(skins);

        const shuffledSkins = [...skins];
        
        for (let index = shuffledSkins.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [shuffledSkins[index], shuffledSkins[randomIndex]] =
                [shuffledSkins[randomIndex], shuffledSkins[index]];
        }

        // Build slides off-screen, then add them to the page in one update.
        const fragment = document.createDocumentFragment();

        shuffledSkins.forEach(skin => {
            const chromas = skin.chromas || [];
            // Fall back to a chroma render when a skin has no display icon.
            const imageUrl = skin.displayIcon ||
                (chromas.find(chroma => chroma.fullRender) || {}).fullRender;
            if (!imageUrl) {
                return;
            }

            const slide = document.createElement('div');
            slide.classList.add('swiper-slide');

            const image = document.createElement('img');
            image.src = imageUrl;
            image.alt = skin.displayName || 'Valorant weapon skin';
            image.loading = 'lazy';

            const name = document.createElement('p');
            name.classList.add('weapon-skin-name');
            name.textContent = skin.displayName || 'Unnamed weapon skin';

            slide.append(image, name);
            fragment.appendChild(slide);
        });

        slides.replaceChildren(fragment);
        const slideCount = slides.children.length;
        if (slideCount === 0) {
            status.textContent = 'No weapon skins are available right now.';
            return;
        }

        status.remove();
        const prefersReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        new Swiper('.weapon-skin-swiper', {
            loop: slideCount > 1,
            slidesPerView: 1,
            spaceBetween: 16,
            breakpoints: {
                600: {slidesPerView: 2},
                900: {slidesPerView: 3},
                1200: {slidesPerView: 4}
            },
            autoplay: prefersReducedMotion
                ? false
                : {
                    delay: 3000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true
                },
            pagination: {
                el: '.weapon-skin-swiper .swiper-pagination',
                clickable: true,
                dynamicBullets: true
            },
            navigation: {
                nextEl: '.weapon-skin-swiper .swiper-button-next',
                prevEl: '.weapon-skin-swiper .swiper-button-prev'
            }
        });
    } catch (error) {
        console.error('Unable to load Valorant weapon skins:', error);
        status.textContent = 'Unable to load weapon skins right now.';
    }
}

// Load saved skin UUIDs from Supabase using this browser's visitor ID.
async function initializeSavedSkins(skins) {
    savedSkinData = skins;

    try {
        savedSkinIds = new Set(await window.savedSkinStorage.load());
        renderSavedSkins();
    } catch (error) {
        console.error('Unable to load saved skins:', error);
        document.getElementById('saved-skins-status').textContent =
            'Saved skins are unavailable because the server could not be reached.';
    }
}

// Add a remove button so users can manage saved skins on this page.
function createRemoveSavedButton(skin) {
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.add('save-skin-button');
    button.textContent = 'Remove from saved';
    button.addEventListener('click', () => toggleSavedSkin(skin, button));
    return button;
}

// Remove a skin from Supabase, then refresh the list on success.
async function toggleSavedSkin(skin, button) {
    button.disabled = true;
    try {
        await window.savedSkinStorage.remove(skin.uuid);
        savedSkinIds.delete(skin.uuid);
        renderSavedSkins();
    } catch (error) {
        console.error('Unable to remove saved skin:', error);
        document.getElementById('saved-skins-status').textContent =
            'Could not update saved skins. Check the server connection.';
    } finally {
        if (button.isConnected) {
            button.disabled = false;
        }
    }
}

// Render saved skin cards using the current API data and stored UUIDs.
function renderSavedSkins() {
    const container = document.getElementById('saved-skins-grid');
    const status = document.getElementById('saved-skins-status');
    const savedSkins = savedSkinData.filter(skin => savedSkinIds.has(skin.uuid));
    container.replaceChildren();

    if (savedSkins.length === 0) {
        status.textContent = 'No skins saved yet. Open a skin from the Skins tab to save it.';
        return;
    }

    status.textContent = `${savedSkins.length} skin(s) saved in this browser.`;
    savedSkins.forEach(skin => {
        const card = document.createElement('article');
        card.classList.add('saved-skin-card');

        const chroma = (skin.chromas || []).find(item => item.fullRender);
        const imageUrl = skin.displayIcon || (chroma && chroma.fullRender);
        if (imageUrl) {
            const image = document.createElement('img');
            image.src = imageUrl;
            image.alt = skin.displayName || 'Valorant weapon skin';
            image.loading = 'lazy';
            card.appendChild(image);
        }

        const name = document.createElement('h3');
        name.textContent = skin.displayName || 'Unnamed weapon skin';
        card.appendChild(name);
        card.appendChild(createRemoveSavedButton(skin));
        container.appendChild(card);
    });
}

// Counts skins by content tier and weapon class, then renders both charts.
async function renderWeaponSkinCharts(skins) {
    const status = document.getElementById('skin-chart-status');

    try {
        const [tiersResponse, weaponsResponse] = await Promise.all([
            fetch('https://valorant-api.com/v1/contenttiers'),
            fetch('https://valorant-api.com/v1/weapons')
        ]);
        if (!tiersResponse.ok || !weaponsResponse.ok) {
            throw new Error('Unable to fetch content tiers or weapon data');
        }

        const [tiersResult, weaponsResult] = await Promise.all([
            tiersResponse.json(),
            weaponsResponse.json()
        ]);

        const tierNames = new Map(
            tiersResult.data.map(tier => [tier.uuid, tier.displayName])
        );
        // Skins store tier UUIDs, so translate them to display names before counting.
        const tierCounts = new Map();
        skins.forEach(skin => {
            const tierName = tierNames.get(skin.contentTierUuid) || 'No Content Tier';
            tierCounts.set(tierName, (tierCounts.get(tierName) || 0) + 1);
        });

        const weaponCounts = new Map();
        weaponsResult.data.forEach(weapon => {
            // Remove the API enum prefix and group each weapon's skins by class.
            const category = (weapon.category || '').split('::').pop() || 'Other';
            weaponCounts.set(
                category,
                (weaponCounts.get(category) || 0) + (weapon.skins || []).length
            );
        });

        const chartColors = ['#FF4655', '#EFC94C', '#43AA8B', '#577590', '#9B5DE5', '#F9844A', '#4CC9F0'];
        
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {display: false}
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {precision: 0}
                }
            }
        };

        new Chart(document.getElementById('tier-chart'), {
            type: 'bar',
            data: {
                labels: [...tierCounts.keys()],
                datasets: [{
                    label: 'Number of skins',
                    data: [...tierCounts.values()],
                    backgroundColor: chartColors
                }]
            },
            options: chartOptions
        });

        new Chart(document.getElementById('weapon-chart'), {
            type: 'bar',
            data: {
                labels: [...weaponCounts.keys()],
                datasets: [{
                    label: 'Number of skins',
                    data: [...weaponCounts.values()],
                    backgroundColor: chartColors
                }]
            },
            options: chartOptions
        });

        status.remove();
    } catch (error) {
        console.error('Unable to load skin statistics:', error);
        status.textContent = 'Unable to load skin statistics right now.';
    }
}

loadWeaponSkins();
