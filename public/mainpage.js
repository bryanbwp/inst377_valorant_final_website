async function fetchData() {
    try {
        const response = await fetch('https://valorant-api.com/v1/weapons/skins');
        const data = await response.json();
        const skins = data.data;
        displaySkins(skins);
    } catch (error) {
        console.error('Error fetching skin data:', error);
    }};

fetchData();

function displaySkins(skins) {
    const skinContainer = document.getElementById('skin-grid');
    skinContainer.innerHTML = '';
    skins.forEach(skin => {
        const skinElement = document.createElement('div');
        skinElement.classList.add('skin');
        const skinName = skin.displayName || skin.name || 'Unnamed skin';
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