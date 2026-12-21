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
