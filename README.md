# Linden Street · 3D city in JavaScript

**[Download the starter ZIP](https://github.com/Maitham16/city_flood_javascript/releases/download/v0.1.0/Linden-Street-Starter.zip)**

This is the first lesson in Kilizu’s city flood project. You’ll place three houses along a street using JavaScript and Three.js. This starter covers house placement. Rain and flooding come later.

## What you write

You start with an empty [city.js](city.js). The starter provides the street, lighting, camera, house models and the [code in street.js](street.js) that loads and positions them. Each call to `addHouse(x)` chooses a position in meters. The function uses a model that’s already in the project.

## Run the starter

1. Download the ZIP above. On Windows, right-click the ZIP and choose **Extract All**. On macOS, double-click the ZIP.
2. In VS Code, choose **File → Open Folder**. Open the **Linden Street** folder containing `city.js` and `start.mjs`. If you used **Code → Download ZIP** on GitHub, the extracted folder will be named after this repository instead.
3. Install [Node.js](https://nodejs.org/) if needed. Open **Terminal → New Terminal** in VS Code. Run the following command and leave the terminal open.

   ```sh
   node start.mjs
   ```

4. Open the local link printed in the terminal in a browser with WebGL 2. You should see an empty building site. The Three.js library and models are included.
5. In `city.js`, type one line at a time. Save after each line and keep the previous ones.

   ```js
   addHouse(0);
   addHouse(6);
   addHouse(-6);
   ```

The red door appears in the center, the yellow door on the right, and the blue door on the left. The terminal prints the center of each house. Press **Control+C** in the terminal when you finish.

## Try changing one position

Each house is six meters wide. Change the second call to `addHouse(5);` and save. The starter checks for overlap and shows a warning. Restore `addHouse(6);` to make the houses meet edge to edge.

If the scene stays blank, check the terminal link, the filename and the capital H in `addHouse`. If the terminal cannot find `node`, install Node.js and reopen VS Code.

The bundled Three.js library and its add-ons carry the [Three.js MIT license](vendor/LICENSE).
