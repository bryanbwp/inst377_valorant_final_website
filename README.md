# Valorant Skins Website
#### Made by Bryan A. and Nathan C.

### Description
Our website showcases all the in-game cosmetics (skins) for Valorant, a popular first-person-shooter (FPS) video game. On the **main page**, we display the thousands of gun-skins which Valorant offers for purchase through their in-game stores. On our site, users can easily browse and filter through the many skins to find cosmetic designs they like. This helps Valorant players find the skin designs they want (like the 'Gaia' or 'Comet' series). We also designed our site to have less visual clutter than similar sites like https://valorantstrike.com/  and to maximize the amount of skins shown while maintaining high-quality displays of skin designs.
Our **random skins page** helps indecisive players by offering them a detailed view of random skins, helping to reduce decision fatigue.
Our **more info** page also offer additional weapon statistics .
  

### Target Browsers
Our website is designed for PC and Laptop Screens, but it also renders quite well on mobile Android/IOS devices.  

  
[Developer Manual](#developer-manual)

--- 
# Developer Manual

## Saving skins with Supabase

1. Run [`supabase/saved_skins.sql`](./supabase/saved_skins.sql) in the Supabase SQL Editor.
2. Set `SUPABASE_URL` and `SUPABASE_KEY` in the server environment. `SUPABASE_KEY` must be a server-only service-role key; do not put it in browser code or commit it.
3. Run the Express app locally with `npm start` and open `http://localhost:3000`, or deploy it to Vercel with the same environment variables.

The saved list is keyed by the browser's generated visitor ID. It is not authentication; clearing browser storage loses the ID, and the ID should not be used to protect sensitive data.

