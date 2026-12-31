import test from "node:test";
import assert from "node:assert/strict";
import { parse, reverse, train } from "../lib/engine.ts";

test("quick start matches Glassbox", () => {
  const nodes = parse("a * b + 1", 2, -3);
  assert.deepEqual(
    nodes.map((n) => n.value),
    [2, -3, -6, 1, -5],
  );
  assert.deepEqual(reverse(nodes), [-3, 2, 1, 1, 1]);
});
test("one node for a shared leaf and two contributions from multiplication", () => {
  const nodes = parse("a*a+a", 2, 1);
  assert.equal(nodes.length, 3);
  assert.deepEqual(reverse(nodes, 1), [1, 1, 1]);
  assert.deepEqual(reverse(nodes), [5, 1, 1]);
});
test("gradients agree with centered differences", () => {
  for (const src of [
    "(a*b+1)/a",
    "tanh(a + b) * a",
    "exp(-a) + log(b)",
    "relu(b-a)+a",
  ]) {
    const g = reverse(parse(src, 0.6, 1.3));
    const f = (a) => parse(src, a, 1.3).at(-1).value;
    const idx = parse(src, 0.6, 1.3).findIndex((n) => n.label === "a");
    assert.ok(Math.abs((f(0.600001) - f(0.599999)) / 2e-6 - g[idx]) < 1e-7);
  }
});
test("malformed and out-of-domain expressions fail safely", () => {
  for (const src of [
    "",
    "b/0",
    "log(-1)",
    "a**2",
    "window.alert()",
    "1 2",
    "(a",
    "exp(1000)",
    "a+".repeat(100) + "a",
  ])
    assert.throws(() => parse(src, 2, 1));
});
test("training is deterministic and responds to the rate", () => {
  const run = train(0.1);
  assert.deepEqual(train(0.1), run);
  assert.ok(run[100].loss < run[0].loss);
  assert.notEqual(run[5].loss, train(0.4)[5].loss);
  for (let i = 1; i <= 80; i++)
    assert.ok(train(i / 100).every((p) => Number.isFinite(p.loss)));
});
