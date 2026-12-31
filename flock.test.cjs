const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

// Start the browser script with an empty canvas and no scheduled frames.
const control = { value: "0", addEventListener() {}, getContext: () => ({ clearRect() {} }) };
const { Boid, Vector } = runInNewContext(readFileSync(require.resolve("./script.js"), "utf8") + "\n({Boid, Vector})", {
    document: { getElementById: () => control },
    window: control,
    requestAnimationFrame() {},
});

function bird(x, y, vx = 0, vy = 0) {
    const b = new Boid(x, y, 3.5, "#000000");
    b.velocity = new Vector(vx, vy);
    return b;
}

test("each candidate is visited once for all three flocking rules", () => {
    const self = bird(0, 0);
    const other = bird(10, 0);
    let visits = 0;
    const flock = [self, other];
    Object.defineProperty(flock, 1, { get() { visits++; return other; } });
    self.flock(flock, null, 1);
    assert.equal(visits, 1);
});

test("only close neighbors repel, and the perception boundary is excluded", () => {
    const self = bird(0, 0);
    self.flock([self, bird(10, 0), bird(0, 40, 0, 1), bird(-50, 0, 0, -2)], null, 1);
    // Alignment points up the y axis, cohesion follows (10, 40), and separation points left.
    const scale = 0.8 * self.maxForce / Math.hypot(10, 40);
    assert.ok(Math.abs(self.acceleration.x - (10 * scale - 1.5 * self.maxForce)) < 1e-12);
    assert.ok(Math.abs(self.acceleration.y - (40 * scale + self.maxForce)) < 1e-12);
});

test("a lone bird coasts and coincident birds keep finite forces", () => {
    const self = bird(100, 100, 1, 0);
    self.flock([self], null, 1);
    assert.equal(self.acceleration.mag(), 0);
    self.flock([self, bird(100, 100, 1, 0)], null, 1);
    assert.ok(Math.abs(self.acceleration.x - self.maxForce * (1 - 0.8 - 1.5)) < 1e-12);
    assert.equal(self.acceleration.y, 0);
});

test("the nearer of two opposite neighbors exerts more separation force", () => {
    const self = bird(0, 0);
    self.flock([self, bird(10, 0), bird(-20, 0)], null, 1);
    assert.ok(Math.abs(self.acceleration.x + (0.8 + 1.5) * self.maxForce) < 1e-12);
    assert.equal(self.acceleration.y, 0);
});
