import { test } from "node:test";
import assert from "node:assert/strict";
import { bacaAngka } from "./angka.mjs";

test("angka bulat dan desimal titik terbaca", () => {
  assert.equal(bacaAngka("2"), 2);
  assert.equal(bacaAngka("1.5"), 1.5);
  assert.equal(bacaAngka(" 3 "), 3);
});

test("teks kosong atau bukan angka → NaN", () => {
  for (const teks of ["", "   ", "abc", undefined]) {
    assert.ok(Number.isNaN(bacaAngka(teks)), `teks = ${JSON.stringify(teks)}`);
  }
});
