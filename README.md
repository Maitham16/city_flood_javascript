# Linden Street · 3D city flood simulation in JavaScript

**[Download the starter ZIP](https://github.com/Maitham16/city_flood_javascript/releases/download/v1.0.1/Linden-Street-Starter.zip)** · **[Download the finished ZIP](https://github.com/Maitham16/city_flood_javascript/releases/download/v1.0.1/Linden-Street-Finished.zip)**

Place houses in Three.js, program a simple water balance, and test how much rain it takes to flood the sidewalk. This is a classroom model with a flat road and uniform water depth. It cannot predict a real flood.

## Start here

1. Install [VS Code](https://code.visualstudio.com/) and the [LTS version of Node.js](https://nodejs.org/) if needed. The Three.js library and models are included.
2. Download the starter above. On Windows, right-click the ZIP and choose **Extract All**. On macOS, double-click the ZIP. Keep the two downloads in separate folders.
3. In VS Code, choose **File → Open Folder**. Open **Linden Street** in the starter, or **Linden Street Finished** to try the solution. If you cloned this repository, open the repository folder. You should see `city.js` and `start.mjs` together.
4. Choose **Terminal → New Terminal** and run

   ```sh
   node start.mjs
   ```

5. Open the local link printed in the terminal in a browser with WebGL 2. Keep the terminal open. To stop the server later, press **Control+C**.
6. In the starter, edit the empty [city.js](city.js) and save after each step. The browser checks the file automatically. The finished download opens with a heavy storm already programmed.

## What comes with the starter

The street, lamps, trees and prebuilt houses are in [assets](assets). [street.js](street.js) loads them, exposes the helper functions and controls the views. [weather.js](weather.js) draws the rain and the reflective water. Your code chooses where the houses go and calculates the water depth. See the [complete lesson code](solution/city.js) when you need it.

## 1 · Place the houses

Type the following lines one at a time, keeping each previous line. Save after each one.

```js
addHouse(0);
addHouse(6);
addHouse(-6);
extendStreet();
```

Each call to `addHouse(x)` places an existing model. Look for red in the center, yellow on the right, and blue on the left. The argument sets the center in meters. The marker under the first house shows its six-meter width. It disappears when you add the next house. Try changing 6 to 5 to see the overlap warning. Restore it to 6. The last line duplicates this block to make a longer, two-sided street.

## 2 · Track the water

Below those lines, type

```js
const rain = 20;
const drain = 5;
let depth = 0;

function step() {
  depth = depth + rain;
  depth = depth - drain;
  depth = Math.max(0, depth);
  showWater(depth);
}
```

The inputs are millimeters of water added and removed per step. The road starts dry. The last two instructions prevent negative depth and show the result. Add `step();` below the closing brace and save. Expect **15 mm**. Add a second `step();` and save. Expect **30 mm**. With rain at 2, the drain can take all the water and the result is **0 mm**.

## 3 · Test the storm

Restore rain to 20. Remove both standalone calls to `step();`. Keep the function itself. At the bottom type

```js
runStorm(rain, step);
```

The starter calls your function ten times, one simulated step per second of playback. Switch between **Aerial**, **Street**, **Curb** and **Door**. Replay starts again from zero. The curb is 135 mm above the road. The example uses a fixed drain capacity of 5 mm per step.

| Rain per step | Depth after 10 steps | Result |
| --- | --- | --- |
| 18 mm | 130 mm | 5 mm below the curb |
| 18.5 mm | 135 mm | At the top |
| 19 mm | 140 mm | 5 mm above the curb |
| 20 mm | 150 mm | 15 mm above the curb |
| 40 mm | 350 mm | 215 mm above the curb |

**Challenge** — With rain at 40, how large must the drain capacity be to keep water from spilling over the curb in ten steps? Try changing the drain and saving again.

## If you get stuck

- Check the capital letters in `addHouse`, `extendStreet`, `Math.max`, `showWater` and `runStorm`.
- Check that the last line passes `step` without parentheses. Keep the two temporary calls out of the storm test.
- If the link fails, check the address printed by Node. Avoid opening the HTML file directly. If Node is missing, install it and reopen the terminal.
- If the view is black, use a browser with WebGL 2 and hardware acceleration enabled.

The bundled Three.js library and add-ons use the [Three.js MIT license](vendor/LICENSE).
