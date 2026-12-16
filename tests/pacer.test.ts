import { expect, test } from "vitest";
import { createPacer } from "../lib/pacer.ts";

test("seven calls at 5 a minute: the last two wait for the next window", async () => {
  const waits: number[] = [];
  const pace = createPacer(5, async (ms) => void waits.push(ms), () => 0);
  await Promise.all(Array.from({ length: 7 }, () => pace(() => {})));
  expect(waits).toEqual([61_000, 61_000]);
});

test("zero turns pacing off", async () => {
  const waits: number[] = [];
  const pace = createPacer(0, async (ms) => void waits.push(ms), () => 0);
  for (let i = 0; i < 20; i++) await pace(() => {});
  expect(waits).toEqual([]);
});
