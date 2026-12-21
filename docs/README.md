# Valorant Skins Website

#### Made by Bryan A. and Nathan C.

### Description
Our website (built in node.js) showcases all the in-game cosmetics (skins) for Valorant, a popular first-person-shooter (FPS) video game. On the **main page**, we display the thousands of gun-skins which Valorant offers for purchase through their in-game stores. On our site, users can easily browse and filter through the many skins to find cosmetic designs they like. This helps Valorant players find the skin designs they want (like skins from the 'Gaia' or 'Comet' series). We also designed our site to have less visual clutter than similar sites like https://valorantstrike.com/  and to maximize the amount of skins shown while maintaining high-quality displays of skin designs.
Our **random skins page** helps indecisive players by offering them a detailed view of random skins, helping to reduce decision fatigue.
Our **more info** page also offers additional interesting statistics about the hundreds of types of weapon skins within Valorant. Here, users can also see a slider-collection of skins from a single series, helping users understand the color palette and design features associated with a skin series.

### Target Browsers
Our website is designed for PC and Laptop Screens, but it also renders quite well on mobile Android/IOS devices.  

  
[Developer Manual](#developer-manual)

--- 
# Developer Manual


### Local Installation & Setup

Clone our Repository into your computer.
$ git clone https://github.com/bryanbwp/inst377_valorant_final_website.git

Make Sure to have a **recent** version of node.js installed on your machine (version 25.x.x and newer should work)

[Node.js link](https://nodejs.org/en/download)

You will need to make a .env file in the root-folder of the project (where index.js and .gitignore are). Your .env file should have **keys** to SUPABASE, one of the dependencies. You can go to Supabase and register for a free account to get these keys. Do not release your Supabase **URL or Key** to the public.

Make your .env file like this
~~~
SUPABASE_URL = (your own URL)
SUPABASE_KEY = (your own key)
~~~

Using a terminal (like Windows PowerShell), navigate to the folder containing your local installation of the project.
Type "npm start" into the terminal. 

And our website should now be locally-hosted on one of your local computer's ports. (We configured the project to be hosted on port 3000)

Type http://localhost:3000/ into a browser. Now you should see our website rendered, and you can make real-time changes to the website.

### Using the Valorant API 

Our website uses the [Valorant-API](https://valorant-api.com/)  and it's API endpoints such as...
**/v1/weapons/skins**
**/v1/contenttiers**


