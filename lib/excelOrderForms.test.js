import test from "node:test";
import assert from "node:assert/strict";
import { formatPhone } from "./excelOrderForms.js";

test("formats 11-digit mobile numbers with hyphens", () => {
  assert.equal(formatPhone("01012345678"), "010-1234-5678");
});

test("normalizes already-hyphenated or spaced input the same way", () => {
  assert.equal(formatPhone("010-1234-5678"), "010-1234-5678");
  assert.equal(formatPhone("010 1234 5678"), "010-1234-5678");
  assert.equal(formatPhone("010.1234.5678"), "010-1234-5678");
});

test("formats 10-digit Seoul landline numbers (02) as 2-4-4", () => {
  assert.equal(formatPhone("0212345678"), "02-1234-5678");
});

test("formats other 10-digit numbers as 3-3-4", () => {
  assert.equal(formatPhone("0101234567"), "010-123-4567");
});

test("formats 9-digit Seoul landline numbers (02) as 2-3-4", () => {
  assert.equal(formatPhone("021234567"), "02-123-4567");
});

test("returns unrecognized-length input unchanged instead of guessing", () => {
  assert.equal(formatPhone("12345"), "12345");
  assert.equal(formatPhone(""), "");
  assert.equal(formatPhone(undefined), "");
});
