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

// 서비스 계정으로 먼저 읽고, 안 되면 기존처럼 공개 링크로 읽는다(전환 중에도 사이트가 멈추지 않게).
export async function fetchPrivateSheetCsv(url, deps = {}) {
  const { fetchImpl = fetch } = deps;
  if (isExportUrl(url)) {
    try {
      return await fetchWithServiceAccount(url, deps);
    } catch (err) {
      console.warn("sheet service account read failed, trying public link:", err.message);
    }
  }
  return requestCsv(url, {}, fetchImpl);
}
