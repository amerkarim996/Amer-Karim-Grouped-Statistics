import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const G = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

// 10-20 with 3, 20-30 with 5, 30-40 with 8, 40-50 with 4: twenty readings.
const marks = [
  { from: 10, to: 20, frequency: 3 },
  { from: 20, to: 30, frequency: 5 },
  { from: 30, to: 40, frequency: 8 },
  { from: 40, to: 50, frequency: 4 }
];

test("the table with midpoints and running totals", () => {
  const t = G.table(marks);
  assert.equal(t.total, 20);
  assert.equal(t.rows[0].midpoint, 15);
  assert.equal(t.rows[2].midpoint, 35);
  assert.equal(t.rows[1].cumulative, 8, "three plus five");
  assert.equal(t.rows[3].cumulative, 20);
  close(t.rows[2].share, 40, 1e-9, "eight of twenty is forty per cent");
  assert.throws(() => G.table([{ from: 10, to: 20, frequency: 0 }]), /أكبر من صفر/);
  assert.throws(() => G.table([{ from: 20, to: 10, frequency: 2 }]), /أكبر من بدايتها/);
  assert.throws(() => G.table([{ from: 10, to: 20, frequency: 2 }, { from: 15, to: 25, frequency: 3 }]), /مرتبة ومش متداخلة/);
});

test("the mean from the midpoints", () => {
  close(G.mean(marks), 31.5, 1e-9, "the midpoints weighted by their frequencies: 630 over twenty");
  close(G.mean([{ from: 0, to: 10, frequency: 4 }]), 5, 1e-12, "one class is just its midpoint");
});

test("the median class and the median inside it", () => {
  const m = G.median(marks);
  assert.equal(m.index, 2, "the tenth reading falls in the third class");
  assert.equal(m.className, "30 - 40");
  close(m.value, 32.5, 1e-9, "ten and a half readings in, two and a half of the eight along");
});

test("the modal class and the mode inside it", () => {
  const m = G.mode(marks);
  assert.equal(m.index, 2);
  assert.equal(m.className, "30 - 40");
  assert.equal(m.frequency, 8);
  close(m.value, 34.285714, 1e-6, "three below and four above pull it off centre: 30 plus three sevenths of the class");
});

test("the summary, and a table where the mode has no neighbour above it", () => {
  const s = G.summary(marks);
  assert.equal(s.total, 20);
  assert.equal(s.classes, 4);
  close(s.mean, 31.5, 1e-9);
  close(s.median.value, 32.5, 1e-9);
  close(s.mode.value, 34.285714, 1e-6);
  const symmetric = G.mode([{ from: 0, to: 10, frequency: 2 }, { from: 10, to: 20, frequency: 6 }, { from: 20, to: 30, frequency: 2 }]);
  assert.equal(symmetric.index, 1, "the tallest class is the middle one");
  close(symmetric.value, 15, 1e-9, "with equal neighbours on both sides the estimate sits at the middle of the class");
});

test("a class on the edge of the table", () => {
  const m = G.mode([{ from: 0, to: 10, frequency: 2 }, { from: 10, to: 20, frequency: 6 }]);
  assert.equal(m.index, 1);
  close(m.value, 14, 1e-9, "the last class has no neighbour above it, so only the one below pulls");
  assert.throws(() => G.median([]), /فئة واحدة على الأقل/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.GroupedStatistics, "object");
  assert.equal(context.GroupedStatistics.table(marks).total, 20);
});