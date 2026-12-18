addHouse(0);
addHouse(6);
addHouse(-6);
extendStreet();

const rain = 40;
const drain = 5;
let depth = 0;

function step() {
  depth = depth + rain;
  depth = depth - drain;
  depth = Math.max(0, depth);
  showWater(depth);
}

runStorm(rain, step);
