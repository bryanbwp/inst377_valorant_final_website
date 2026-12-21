async function fetchRandomSkinData() {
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
		
		/* Brie's testing */
		console.log(skins);
		console.log("Length of skins JSON array "+ skins.length  );
		var randomSkinIndex = Math.floor(Math.random() * skins.length );
		var randomSkin = skins[randomSkinIndex];
		var randomUuid =  randomSkin['uuid'];
		console.log(randomSkin)
		console.log("Random Skin Uuid: " + randomUuid);
		console.log( randomSkin['displayIcon'] );

		const randomSkinDiv = document.getElementById("randomSkinDiv");

		const randomIMG = document.createElement("img");
		randomIMG.src = randomSkin['displayIcon'];

		randomSkinDiv.appendChild(randomIMG);

		window.location.href = "mainpage.html?skin=" + randomUuid;

		

	} catch (error) {
        console.error('Error fetching skin data:', error);
        /* document.getElementById('skin-grid').textContent = 'Unable to load skins right now.'; */
    }
}

fetchRandomSkinData();