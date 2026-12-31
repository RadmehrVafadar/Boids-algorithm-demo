
## Startup Instructions

1. Run `npm update` to update dependencies.
2. Run `npm run build` to compile TypeScript.
3. Open with Live Server (right-click index.html > Open with Live Server).

## Flocking checks

Run `npm test` with Node.js 20 or later to rebuild the browser script and check the steering rules.
Alignment and cohesion share one scan of the flock, with a smaller radius for separation.
Each bird still moves before the next bird evaluates its neighbors.

## Demo

![Boids Demo](demo.gif)
