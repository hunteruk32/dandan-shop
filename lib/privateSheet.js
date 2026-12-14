import { GoogleAuth } from "google-auth-library";

// 개인정보가 든 시트(주문·회원)를 링크 공개 없이 읽는다. 서비스 계정 이메일을 시트에 "뷰어"로
// 공유해 두면 된다. 전용 키(SHEETS_SERVICE_ACCOUNT_KEY)가 없으면 GA4용 서비스 계정을 같이 쓴다.
const SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const TIMEOUT_MS = 10000;

let cachedAuth;

function readCredentials() {
  const raw = process.env.SHEETS_SERVICE_ACCOUNT_KEY || process.env.GA4_SERVICE_ACCOUNT_KEY;
  if (!raw) return null;
  try {
    const credentials = JSON.parse(raw);
    return credentials.client_email && credentials.private_key ? credentials : null;
  } catch {
    return null;
  }
}

export function sheetReaderEmail() {
  return readCredentials()?.client_email || null;
}

async function getAccessToken() {
  if (cachedAuth === undefined) {
    const credentials = readCredentials();
    cachedAuth = credentials ? new GoogleAuth({ credentials, scopes: [SCOPE] }) : null;
  }
  return cachedAuth ? cachedAuth.getAccessToken() : null;
}

// "웹에 게시" 주소(/d/e/...)는 로그인과 무관하게 공개라서 인증을 붙일 수 없다.
export function isExportUrl(url) {
  return /^https:\/\/docs\.google\.com\/spreadsheets\/d\/(?!e\/)[\w-]+\/export\?/.test(String(url || ""));
}

// 비공개 시트를 인증 없이 열면 구글이 로그인 HTML을 200으로 준다. 이를 CSV로 읽으면 "회원 0명"이
// 되어 버리므로, CSV가 아니면 실패로 처리한다.
async function requestCsv(url, headers, fetchImpl) {
  const res = await fetchImpl(url, { cache: "no-store", headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Sheet CSV fetch failed: ${res.status}`);
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/csv")) throw new Error(`Sheet CSV fetch failed: not CSV (${type.split(";")[0]})`);
  return res.text();
}

export async function fetchWithServiceAccount(url, { fetchImpl = fetch, getToken = getAccessToken } = {}) {
  const token = await getToken();
  if (!token) throw new Error("Sheet service account is not configured");
  return requestCsv(url, { Authorization: `Bearer ${token}` }, fetchImpl);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const RETRY_DELAYS_MS = [400, 1200];
const lastGood = new Map(); // url -> 마지막으로 성공한 CSV (구글이 잠깐 막아도 사이트가 안 깨지게)
const inflight = new Map(); // url -> 진행 중인 요청 (동시 요청을 하나로 합쳐 구글 한도 보호)

function isRetryable(err) {
  return /failed: (429|5\d\d)\b/.test(err?.message || "") || err?.name === "TimeoutError";
}

async function readOnce(url, deps) {
  const { fetchImpl = fetch } = deps;
  if (isExportUrl(url)) {
    let lastErr;
    for (let i = 0; i <= RETRY_DELAYS_MS.length; i++) {
      try {
        return await fetchWithServiceAccount(url, deps);
      } catch (err) {
        lastErr = err;
        if (!isRetryable(err) || i === RETRY_DELAYS_MS.length) break;
        await sleep(RETRY_DELAYS_MS[i]);
      }
    }
    console.warn("sheet service account read failed, trying public link:", lastErr?.message);
  }
  return requestCsv(url, {}, fetchImpl);
}

// 서비스 계정으로 먼저 읽고(429·5xx는 재시도), 안 되면 기존처럼 공개 링크로 읽는다.
// 그래도 실패하면 마지막으로 성공한 내용을 돌려줘 일시적인 구글 장애로 사이트가 멈추지 않게 한다.
export async function fetchPrivateSheetCsv(url, deps = {}) {
  if (inflight.has(url)) return inflight.get(url);
  const job = (async () => {
    try {
      const text = await readOnce(url, deps);
      lastGood.set(url, text);
      return text;
    } catch (err) {
      if (lastGood.has(url)) {
        console.warn("sheet read failed, serving last good copy:", err.message);
        return lastGood.get(url);
      }
      throw err;
    } finally {
      inflight.delete(url);
    }
  })();
  inflight.set(url, job);
  return job;
}
