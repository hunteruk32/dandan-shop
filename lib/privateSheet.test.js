import test from "node:test";
import assert from "node:assert/strict";
import { fetchPrivateSheetCsv, isExportUrl } from "./privateSheet.js";

const URL_ = "https://docs.google.com/spreadsheets/d/abc_-1/export?format=csv&gid=0";
const reply = (body, type = "text/csv; charset=utf-8", status = 200) =>
  new Response(body, { status, headers: { "content-type": type } });
const getToken = async () => "tok";

test("내보내기 주소만 인증 대상이다", () => {
  assert.equal(isExportUrl(URL_), true);
  assert.equal(isExportUrl("https://docs.google.com/spreadsheets/d/e/2PACX-x/pub?output=csv"), false);
  assert.equal(isExportUrl("https://evil.example/spreadsheets/d/abc/export?format=csv"), false);
});

test("서비스 계정 토큰으로 읽는다", async () => {
  const calls = [];
  const fetchImpl = async (_, o) => (calls.push(o.headers.Authorization), reply("a,b"));
  assert.equal(await fetchPrivateSheetCsv(URL_, { fetchImpl, getToken }), "a,b");
  assert.deepEqual(calls, ["Bearer tok"]);
});

test("인증 읽기가 실패하거나 키가 없으면 공개 링크로 읽는다", async () => {
  const fetchImpl = async (_, o) => (o.headers.Authorization ? reply("", "text/html", 403) : reply("a"));
  assert.equal(await fetchPrivateSheetCsv(URL_, { fetchImpl, getToken }), "a");
  assert.equal(await fetchPrivateSheetCsv(URL_, { fetchImpl, getToken: async () => null }), "a");
});

test("로그인 HTML은 CSV로 취급하지 않는다", async () => {
  const fetchImpl = async () => reply("<html>", "text/html");
  await assert.rejects(fetchPrivateSheetCsv(URL_, { fetchImpl, getToken }), /not CSV/);
});
