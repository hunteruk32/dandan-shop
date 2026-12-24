/**
 * 이 코드를 "매입현황" 구글시트의 확장 프로그램 → Apps Script 에 붙여넣고
 * 웹 앱으로 배포하세요. README.md의 "6단계 — 주문/결제(계좌이체) 연동" 참고.
 *
 * 매입현황 시트 헤더가 반드시 이 순서여야 합니다 (총 24열):
 * 아이디 | 주문일시 | 발송인 | 발송인 주소 | 발송인 전화번호 | 수취인 | 수취인 전화번호 | 수취인 주소 |
 * 카테고리 | 구매품목 | 수량 | 구매가격 | 배송비 | 합계금액 | 결제상태 | 발주 상태 | 배송완료일시 | 토스결제키 |
 * 택배사 | 송장번호 | 비고 | 수정이력 | 유입경로 | 상품ID
 *
 * `유입경로`(23번째)는 손님이 처음 들어온 주소의 utm_source 값을 Next.js가
 * 쿠키로 기억해뒀다가 주문 접수 때 그대로 실어 보낸 걸 적는다(handleCreate). 기존 열
 * 번호를 하나도 안 건드리려고 맨 끝에 추가했다 — 다른 함수에서 쓰는 고정 열 번호(토스결제키
 * 18번째, 수정이력 22번째 등)는 그대로다.
 *
 * `상품ID`(24번째, 맨 끝 열)는 그 주문 줄의 상품마스터 시트 id(p001 등)를 그대로 적어둔다.
 * "구매품목"은 사람이 읽는 상품명+옵션 텍스트라, 나중에 상품명을 바꾸면 그 이전 주문들은
 * 이름으로 상품을 다시 못 찾게 된다(마이페이지 "리뷰 쓰기" 링크가 끊김) — 이 열은 이름이
 * 바뀌어도 변치 않는 값으로 상품을 찾을 수 있게 하려고 추가했다. 이 열도 맨 끝에 추가해서
 * 기존 열 번호는 전혀 안 바뀐다.
 *
 * `배송완료일시`(17번째 열, 발주 상태 바로 다음)는 발주 상태를 "배송완료"로 바꾸면 onEdit
 * 트리거가 자동으로 채웁니다. 직접 입력할 필요 없고, 자동 구매확정(72시간 경과 체크)에만 쓰입니다.
 *
 * `토스결제키`(18번째 열)는 카드결제 승인 시(handleCreate) 자동으로 채워지며,
 * 고객이 카드결제 주문을 취소할 때(handleStatusRequest) 토스페이먼츠 결제취소 API를 자동으로
 * 호출하는 데 쓰입니다. 계좌이체 주문은 이 열이 비어있고, 지금처럼 수동으로 환불 처리합니다.
 *
 * 카드결제 주문은 Next.js 쪽(app/api/order, app/api/payment/confirm)에서 토스 승인이
 * 실제로 끝난 뒤에만 이 매입현황시트에 생성 요청을 보냅니다 — 결제창을 닫고 나가거나
 * 결제가 실패해도 "결제 안 한 주문"이 시트에 안 남도록 하기 위함입니다. 그래서 카드결제
 * 주문은 "카드결제대기"/"입금확인중" 단계 없이 바로 "카드결제완료"/"배송준비중"으로
 * 시작합니다.
 *
 * ── 카드결제 자동 취소 설정 (선택, 안 해도 주문 접수·수동 취소는 정상 작동) ──
 * 카드결제 주문을 고객이 "내 주문 확인"에서 취소 요청하면, 자동으로 토스페이먼츠에 결제취소를
 * 요청하고 바로 "취소완료" 처리합니다(사람이 따로 환불할 필요 없음). 이 기능을 쓰려면:
 *   1) 이 Apps Script 편집기에서 왼쪽 톱니바퀴(프로젝트 설정) 클릭
 *   2) "스크립트 속성" 항목에서 "스크립트 속성 추가"
 *   3) 속성: TOSS_SECRET_KEY / 값: 토스 개발자센터 "실제연동(라이브)" 탭의 시크릿 키
 *      (주문서형·결제창형 연동 키 섹션 — Vercel의 TOSS_SECRET_KEY와 동일한 값)
 * 등록 안 해도 주문 접수·카드결제 승인은 정상 동작하며, 취소만 기존처럼(취소중 상태로 바뀌고)
 * 사람이 직접 토스 상점관리자에서 환불 처리하면 됩니다.
 *
 * ※ 이 구글시트(Apps Script)가 토스 API를 직접 호출하면, 구글 쪽 서버 IP가 토스의
 * "허용 국가/IP" 보안 정책(기본값: 대한민국만 허용)에 막혀 "API 키 접근 정책에 의해
 * 허용되지 않은 요청입니다" 에러가 날 수 있습니다. 이럴 땐 아래 CANCEL_PROXY_URL을
 * 등록해주세요 — 그러면 구글이 아니라 한국 리전에 고정 배포된 Vercel 서버가 대신
 * 토스에 취소를 요청하게 되어 이 문제를 피할 수 있습니다:
 *   1) 이 Apps Script 편집기에서 왼쪽 톱니바퀴(프로젝트 설정) 클릭
 *   2) "스크립트 속성" 항목에서 "스크립트 속성 추가"
 *   3) 속성: CANCEL_PROXY_URL / 값: https://내도메인/api/payment/cancel
 *
 * ── 즉시 반영 설정 (선택, 안 해도 최대 60초 뒤엔 알아서 반영됨) ──
 * 기본적으로 홈페이지는 60초마다 시트 내용을 다시 불러오는데, 그래서 주문 직후 "내 주문
 * 확인"에 내 주문이 바로 안 보일 수 있습니다. triggerRevalidate 참고 — 아래 두 속성을
 * 등록해두면 주문이 생성·수정될 때마다 딜레이 없이 바로 반영됩니다:
 *   1) 이 Apps Script 편집기에서 왼쪽 톱니바퀴(프로젝트 설정) 클릭
 *   2) "스크립트 속성" 항목에서 "스크립트 속성 추가"를 두 번
 *      — REVALIDATE_URL: https://내도메인/api/revalidate
 *      — REVALIDATE_SECRET: Vercel의 REVALIDATE_SECRET과 동일한 랜덤 문자열
 *
 * 비고는 체크아웃 화면에서 고객이 남긴 요청사항입니다. 상품이 여러 개라 줄이 여러 개로 나뉘어도
 * 같은 주문이면 모든 줄에 동일한 값이 채워집니다.
 *
 * 수정이력은 고객이 "내 주문 확인"에서 수취인 정보/비고를 직접 수정할 때마다 이 스크립트가
 * 자동으로 한 줄씩 쌓습니다(타임스탬프 + 무엇을 바꿨는지). 직접 입력할 필요 없어요.
 * 고객은 결제상태가 "입금대기"일 때만 수정할 수 있고, 발송인 정보·상품·수량·가격은 수정 대상이 아닙니다.
 *
 * 한 번의 주문에 상품이 여러 개면(장바구니 주문) 상품마다 한 줄씩 기록됩니다 —
 * 같은 주문번호(아이디)를 공유하고, 발송인/수취인/주문일시/결제상태도 동일하게 채워지되,
 * 카테고리/구매품목/수량/구매가격/배송비/합계금액은 그 상품 한 줄 기준 값입니다.
 * 발주 상태는 상품별로 따로 진행 상황을 관리할 수 있게 각 줄마다 독립적으로 수정하면 됩니다.
 *
 * 아이디 / 주문일시 / 결제상태 / 발주 상태는 이 스크립트가 자동으로 채웁니다.
 * 택배사 / 송장번호는 배송 시작할 때 시트에서 직접 입력하는 칸이라 비워둡니다.
 *
 * 발주 상태는 시트에서 직접 수정합니다. 가능한 값(화면에 색으로 구분되어 표시됨):
 *   정상 흐름: 입금확인중 → 배송준비중 → 배송중 → 배송완료 → 구매확정
 *   취소: 취소중 → 취소완료 / 반품: 반품중 → 반품완료 / 교환: 교환중 → 교환완료
 *
 * "배송완료" → "구매확정"은 고객이 "내 주문 확인"에서 "구매확정" 버튼을 직접 누르거나
 * (handleConfirmPurchase), 버튼을 안 눌러도 배송완료 후 72시간이 지나면 자동으로 바뀝니다
 * (autoConfirmPurchases — 설정 방법은 해당 함수 위 주석 참고, 안 해도 고객이 직접 누르는 건
 * 정상 동작합니다).
 *
 * "내 주문 확인"에서 고객이 취소/반품을 요청하면(handleStatusRequest) 발주 상태가
 * 자동으로 취소중/반품중으로 바뀌고 수정이력에 "[고객] 취소 요청: 사유"가 남습니다.
 * 계좌이체 주문의 실제 환불·반품 처리는 여기서 자동으로 되지 않으니, 확인 후 계좌이체로
 * 환불해주시고 처리가 끝나면 발주 상태를 취소완료/반품완료로 직접 바꿔주세요.
 * 카드결제 주문의 취소는(TOSS_SECRET_KEY 설정 시) 토스페이먼츠 결제취소까지 자동으로 되고
 * 발주 상태도 바로 취소완료로 끝납니다 — 반품은 상품 회수 확인이 먼저 필요해서 자동화하지
 * 않았으니 기존처럼 직접 처리해주세요.
 *
 * 주문번호 형식: ORD-yyMMdd-발송인전화번호뒷4자리-일련번호 (예: ORD-260907-8287-0001).
 * 일련번호는 주문 하나가 상품 여러 개면 그만큼 행이 늘어나므로, "주문 개수"가 아니라
 * "지금까지 쌓인 행 수" 기준으로 매겨집니다 (번호가 듬성듬성 늘어날 수 있음).
 *
 * ── 회원 시트 연동 (연간/당월 주문 통계 자동 갱신, 적립금) ──
 * 주문이 들어올 때마다 "회원" 시트에서 발송인 전화번호가 일치하는 행을 찾아
 * 연간주문횟수 / 연간주문금액 / 당월주문량 / 당월주문금액(D~G열)을 이 시트의 데이터로
 * 다시 계산해서 덮어씁니다. 이 기능을 쓰려면 딱 한 번, 아래처럼 회원 시트의 ID를
 * 스크립트 속성에 등록해주세요:
 *   1) 이 Apps Script 편집기에서 왼쪽 톱니바퀴(프로젝트 설정) 클릭
 *   2) "스크립트 속성" 항목에서 "스크립트 속성 추가"
 *   3) 속성: MEMBER_SHEET_ID / 값: 회원 구글시트 URL의 .../d/와 /edit 사이 긴 문자열
 * 등록 안 해도 주문 접수 자체는 정상 동작하며, 회원 통계 갱신·적립금 적립/차감만 건너뜁니다.
 *
 * 적립금(H열, 8번째 열)도 같은 설정으로 동작합니다. 주문 품목이 "구매확정"되면
 * (handleConfirmPurchase/autoConfirmPurchases 참고) 결제수단(계좌이체/카드) 상관없이
 * 그 품목 금액의 1%가 자동으로 적립되고, 체크아웃에서 적립금을 쓰면(usedPoints)
 * handleCreate에서 그만큼 차감됩니다. 회원 시트에 H열 "적립금"을
 * 미리 추가해주세요 — 숫자만 들어가며, 비어있으면 0으로 취급합니다.
 * 미끼 상품(BENEFIT_EXCLUDED_PRODUCT_IDS, lib/benefitExclusions.js와 같은 목록)은
 * 적립도 사용도 되지 않습니다. 해당 줄의 수정이력에 "[적립제외]"가 남고, 구매확정 때
 * 그 표시가 있으면 1% 적립을 건너뜁니다. 목록을 바꾸면 이 파일과 JS 목록을 같이 고친 뒤
 * 웹 앱을 새 버전으로 배포해야 적립 제외가 반영됩니다.
 *
 * 회원 시트 I열(9번째 열, "첫주문적립판정")은 가입 후 첫 주문 추가 적립(웰컴 적립,
 * tryFirstOrderBonus 참고) 판정 결과를 적어두는 칸입니다 — 미리 I열을 추가해주세요
 * (헤더: 첫주문적립판정). 값이 비어있으면 아직 판정 전, 한 번 판정되면(지급/미달 여부와
 * 무관하게) 그 회원은 다시 판정하지 않습니다 — 평생 1번만 지급되고, 과거에 이미 가입 후
 * 주문을 끝낸 회원에게는 소급 지급되지 않습니다(이 코드가 배포된 뒤로 어떤 주문이 "최종
 * 상태"가 될 때만 판정이 실행되기 때문).
 */
function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.action === "update") return handleUpdate(body);
  if (body.action === "statusRequest") return handleStatusRequest(body);
  if (body.action === "confirmPurchase") return handleConfirmPurchase(body);
  if (body.action === "backfillProductIds") return handleBackfillProductIds(body);
  return handleCreate(body);
}

// 상품ID 열(X, 24번째)이 생기기 전 기존 주문들을 한 번에 채워 넣는다. Next.js 쪽
// (/api/admin/backfill-order-product-ids)이 상품명 매칭으로 {orderId, item, qty, productId}
// 목록을 만들어 보내주면, 여기서는 (아이디·구매품목·수량)이 같고 상품ID가 아직 비어있는
// 행을 찾아 한 줄씩 채운다. 이미 채워진 행(새로 생성된 주문)은 절대 덮어쓰지 않는다.
function handleBackfillProductIds(body) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const rows = Array.isArray(body.rows) ? body.rows : [];
  if (rows.length === 0) return jsonOutput({ ok: true, updated: 0, notFound: 0 });

  const data = sheet.getDataRange().getValues();
  let updated = 0;
  const notFoundList = [];

  rows.forEach(function (r) {
    let found = false;
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0] === r.orderId && row[9] === r.item && String(row[10]) === String(r.qty) && !row[23]) {
        sheet.getRange(i + 1, 24).setValue(r.productId);
        data[i][23] = r.productId; // 메모리에도 반영해서 같은 행이 중복으로 또 매칭되지 않게 한다
        found = true;
        updated++;
        break;
      }
    }
    if (!found) notFoundList.push(r.orderId + ": " + r.item);
  });

  return jsonOutput({ ok: true, updated: updated, notFound: notFoundList.length, notFoundList: notFoundList.slice(0, 30) });
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function handleCreate(body) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const items = Array.isArray(body.items) ? body.items : [];

  const nextDataRow = sheet.getLastRow(); // 헤더가 1행이므로 마지막 데이터 행 번호 = 지금까지 쌓인 행 수
  const now = new Date();
  const dateCode = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyMMdd");
  const phoneLast4 = String(body.senderPhone || "").replace(/[^0-9]/g, "").slice(-4);
  const orderId = "ORD-" + dateCode + "-" + phoneLast4 + "-" + String(nextDataRow).padStart(4, "0");
  const orderedAt = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");

  // 카드결제는 Next.js 쪽에서 토스 승인이 이미 끝난 뒤에만 이 함수를 호출하므로
  // (결제창 이탈 시 빈 주문이 안 남게, 주문 생성 자체를 승인 이후로 미뤘다 — 자세한 내용은
  // app/api/order/route.js, app/api/payment/confirm/route.js 참고), paymentKey가 같이
  // 오면 바로 "카드결제완료"/"배송준비중"으로 시작하고 토스결제키도 같이 저장한다.
  const paymentKey = String(body.paymentKey || "").trim();
  const isConfirmedCard = body.paymentMethod === "card" && paymentKey;
  // 가상계좌는 입금이 실제로 확인된 뒤에만 이 함수가 호출되지만(app/api/payment/toss-webhook
  // 참고), "카드결제완료"라고 쓰면 실제로는 계좌이체인데 카드로 결제한 것처럼 보여서
  // 헷갈린다 — 결제상태만 "입금확인"으로 다르게 쓰고, 발주 상태(배송준비중)는 카드와 동일하게
  // 바로 다음 단계로 넘어간다.
  const isVirtualAccount = isConfirmedCard && !!body.isVirtualAccount;
  const paymentStatus = isVirtualAccount ? "입금확인" : isConfirmedCard ? "카드결제완료" : "입금대기";
  const orderStatus = isConfirmedCard ? "배송준비중" : "입금확인중";
  const usedPoints = Number(body.usedPoints) || 0;
  const historyLines = [];
  if (isConfirmedCard) {
    historyLines.push(
      orderedAt +
        " [토스페이먼츠] " +
        (isVirtualAccount ? "가상계좌 입금 확인 완료" : "카드결제 승인 완료") +
        " (paymentKey: " +
        paymentKey +
        ")"
    );
  }
  if (usedPoints > 0) {
    historyLines.push(orderedAt + " [적립금] " + usedPoints + "원 사용");
  }
  const historyEntry = historyLines.join("\n");

  items.forEach(function (it) {
    var rowHistory = historyEntry;
    if (lineExcludesReward(it)) {
      var markLine = orderedAt + " " + REWARD_EXCLUDED_MARK + (it.productId ? " " + it.productId : "");
      rowHistory = rowHistory ? rowHistory + "\n" + markLine : markLine;
    }
    sheet.appendRow([
      orderId,
      orderedAt,
      body.senderName || "",
      body.senderAddress || "",
      body.senderPhone || "",
      body.recipientName || "",
      body.recipientPhone || "",
      body.recipientAddress || "",
      it.category || "",
      it.item || "",
      it.qty || "",
      it.price || "",
      it.shippingFee || 0,
      it.totalAmount || "",
      paymentStatus,
      orderStatus,
      "", // 배송완료일시 — onEdit 트리거가 발주 상태를 "배송완료"로 바꾸면 자동으로 채운다
      paymentKey,
      "",
      "",
      body.note || "",
      rowHistory,
      body.utmSource || "",
      it.productId || "",
    ]);
  });

  // 전화번호가 숫자로 자동 변환되어 앞자리 0이 사라지는 것을 방지 (텍스트로 강제)
  for (let r = nextDataRow + 1; r <= nextDataRow + items.length; r++) {
    sheet.getRange(r, 5).setNumberFormat("@").setValue(body.senderPhone || "");
    sheet.getRange(r, 7).setNumberFormat("@").setValue(body.recipientPhone || "");
  }
  SpreadsheetApp.flush(); // 회원 시트 연동이 실패해도 주문 자체는 반드시 저장되도록 먼저 커밋한다

  try {
    updateMemberStats(body.senderPhone);
    if (usedPoints > 0) adjustRewardPoints(body.senderPhone, -usedPoints);
  } catch (err) {
    // 회원 통계·적립금 차감 실패해도 주문 접수 자체는 이미 끝났으니 응답에 영향 주지 않는다
  }
  triggerRevalidate("orders");

  return jsonOutput({ ok: true, orderId: orderId });
}

function handleUpdate(body) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const data = sheet.getDataRange().getValues();
  const orderId = String(body.orderId || "").trim();
  const requesterPhone = String(body.requesterPhone || "").replace(/[^0-9]/g, "");

  const rowNumbers = [];
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === orderId) rowNumbers.push(i + 1); // 1-based 시트 행 번호
  }
  if (rowNumbers.length === 0) {
    return jsonOutput({ ok: false, error: "주문을 찾을 수 없어요." });
  }

  const firstRow = data[rowNumbers[0] - 1];
  const senderPhone = String(firstRow[4] || "").replace(/[^0-9]/g, "");
  if (!requesterPhone || senderPhone !== requesterPhone) {
    return jsonOutput({ ok: false, error: "본인 주문만 수정할 수 있어요." });
  }

  const paymentStatus = String(firstRow[14] || "").trim();
  if (paymentStatus !== "입금대기") {
    return jsonOutput({ ok: false, error: "입금 확인 후에는 수정할 수 없어요. 사장님께 문의해주세요." });
  }

  const oldRecipientName = String(firstRow[5] || "").trim();
  const oldRecipientPhone = String(firstRow[6] || "").trim();
  const oldRecipientAddress = String(firstRow[7] || "").trim();
  const oldNote = String(firstRow[20] || "").trim();

  const newRecipientName = String(body.recipientName || "").trim();
  const newRecipientPhone = String(body.recipientPhone || "").trim();
  const newRecipientAddress = String(body.recipientAddress || "").trim();
  const newNote = String(body.note || "").trim();

  const changes = [];
  if (oldRecipientName !== newRecipientName) {
    changes.push("수취인 성함: " + oldRecipientName + " → " + newRecipientName);
  }
  if (oldRecipientPhone.replace(/[^0-9]/g, "") !== newRecipientPhone.replace(/[^0-9]/g, "")) {
    changes.push("수취인 전화번호: " + oldRecipientPhone + " → " + newRecipientPhone);
  }
  if (oldRecipientAddress !== newRecipientAddress) {
    changes.push("수취인 주소: " + oldRecipientAddress + " → " + newRecipientAddress);
  }
  if (oldNote !== newNote) {
    changes.push("비고: " + (oldNote || "(없음)") + " → " + (newNote || "(없음)"));
  }

  if (changes.length === 0) {
    return jsonOutput({ ok: true, changed: false });
  }

  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
  const historyEntry = timestamp + " " + changes.join("; ");

  rowNumbers.forEach(function (r) {
    sheet.getRange(r, 6).setValue(newRecipientName);
    sheet.getRange(r, 7).setNumberFormat("@").setValue(newRecipientPhone);
    sheet.getRange(r, 8).setValue(newRecipientAddress);
    sheet.getRange(r, 21).setValue(newNote);

    const historyCell = sheet.getRange(r, 22);
    const prevHistory = String(historyCell.getValue() || "").trim();
    historyCell.setValue(prevHistory ? prevHistory + "\n" + historyEntry : historyEntry);
  });

  triggerRevalidate("orders");

  return jsonOutput({
    ok: true,
    changed: true,
    historyEntry: historyEntry,
    recipientName: newRecipientName,
    recipientPhone: newRecipientPhone,
    recipientAddress: newRecipientAddress,
    note: newNote,
  });
}

/**
 * 고객이 "내 주문 확인"에서 취소/반품을 요청할 때 호출됨 (action: "statusRequest").
 * body: { orderId, requesterPhone, itemIndex, type: "cancel" | "return", reason }
 *
 * itemIndex는 이 주문(orderId)에 속한 행들 중 몇 번째 상품인지(0부터 시작, 시트에 쌓인
 * 순서 그대로) — Next.js 쪽에서 order.items 배열의 인덱스를 그대로 보내준다.
 *
 * 취소 요청은 발주 상태가 "입금확인중"/"배송준비중"일 때만(아직 배송 시작 전) 가능하고,
 * 반품 요청은 "배송완료"일 때만 가능하다. 카드결제 취소는 토스페이먼츠 결제취소 API를
 * 바로 호출해서 성공하면 "취소완료"까지 끝낸다(cancelTossPayment 참고). 계좌이체 취소와
 * 반품은(자동 환불 수단이 없으므로) 기존처럼 "취소중"/"반품중"으로만 바꾸고, 수정이력에
 * 남긴 뒤 사장님이 직접 환불·반송 수거를 진행하고 완료되면 "취소완료"/"반품완료"로
 * 마무리하면 된다.
 */
function handleStatusRequest(body) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const data = sheet.getDataRange().getValues();
  const orderId = String(body.orderId || "").trim();
  const requesterPhone = String(body.requesterPhone || "").replace(/[^0-9]/g, "");
  const itemIndex = Number(body.itemIndex);
  const type = body.type;
  const reason = String(body.reason || "").trim();

  const rowNumbers = [];
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === orderId) rowNumbers.push(i + 1);
  }
  if (rowNumbers.length === 0) {
    return jsonOutput({ ok: false, error: "주문을 찾을 수 없어요." });
  }

  const firstRow = data[rowNumbers[0] - 1];
  const senderPhone = String(firstRow[4] || "").replace(/[^0-9]/g, "");
  if (!requesterPhone || senderPhone !== requesterPhone) {
    return jsonOutput({ ok: false, error: "본인 주문만 요청할 수 있어요." });
  }

  const targetRowNum = rowNumbers[itemIndex];
  if (!targetRowNum) {
    return jsonOutput({ ok: false, error: "상품을 찾을 수 없어요." });
  }

  const currentStatus = String(sheet.getRange(targetRowNum, 16).getValue()).trim();
  let newStatus;
  if (type === "cancel") {
    if (["입금확인중", "배송준비중"].indexOf(currentStatus) === -1) {
      return jsonOutput({ ok: false, error: "이미 배송이 시작되어 취소할 수 없어요. 반품 요청을 이용해주세요." });
    }
    newStatus = "취소중";
  } else if (type === "return") {
    if (currentStatus !== "배송완료") {
      return jsonOutput({ ok: false, error: "배송완료된 상품만 반품 요청할 수 있어요." });
    }
    newStatus = "반품중";
  } else {
    return jsonOutput({ ok: false, error: "잘못된 요청이에요." });
  }

  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
  const label = type === "cancel" ? "취소 요청" : "반품 요청";
  let historyEntry = timestamp + " [고객] " + label + (reason ? ": " + reason : "");

  const row = data[targetRowNum - 1];
  const itemName = String(row[9] || "").trim(); // 구매품목
  const rowAmount = Number(row[13]) || 0; // 합계금액 — 이 줄(상품) 몫만큼만 부분 취소
  let notifyLine = ""; // 텔레그램 알림에 덧붙일 처리 결과 한 줄

  // 토스페이먼츠로 결제된 주문(카드결제완료/입금확인 — 둘 다 paymentKey가 있다)의 취소
  // 요청이면 토스페이먼츠에 바로 결제취소를 요청한다(반품은 상품 회수 확인이 먼저 필요하므로
  // 자동화하지 않고 기존처럼 사람이 처리한다).
  const paymentStatus = String(sheet.getRange(targetRowNum, 15).getValue()).trim();
  if (type === "cancel" && (paymentStatus === "카드결제완료" || paymentStatus === "입금확인")) {
    const paymentKey = String(row[17] || "").trim();

    const cancelResult = cancelTossPayment(paymentKey, reason || "고객 요청", rowAmount);
    if (cancelResult.ok) {
      newStatus = "취소완료";
      sheet.getRange(targetRowNum, 15).setValue("결제취소완료");
      historyEntry += "\n" + timestamp + " [토스페이먼츠] 자동 취소완료 (" + rowAmount + "원)";
      notifyLine = "✅ 토스 자동취소 완료 (" + rowAmount + "원)";
    } else {
      historyEntry += "\n" + timestamp + " [토스페이먼츠] 자동 취소 실패: " + cancelResult.error + " — 수동으로 확인해주세요.";
      notifyLine = "⚠️ 토스 자동취소 실패: " + cancelResult.error + " — 수동 확인 필요!";
    }
  } else if (type === "cancel") {
    notifyLine = "(입금 전 주문 — 확인 후 처리해주세요)";
  }

  sheet.getRange(targetRowNum, 16).setValue(newStatus);

  const historyCell = sheet.getRange(targetRowNum, 22);
  const prevHistory = String(historyCell.getValue() || "").trim();
  historyCell.setValue(prevHistory ? prevHistory + "\n" + historyEntry : historyEntry);

  tryFirstOrderBonus(sheet, targetRowNum); // 취소완료로 끝난 경우 등, 첫 주문 판정이 걸려있을 수 있음

  triggerRevalidate("orders");

  // 고객이 취소·반품을 요청하면 바로 알아야 하므로(특히 자동취소 실패는 사람이 처리해야 함)
  // 즉시 텔레그램으로 알린다.
  sendTelegramMessage(
    (type === "cancel" ? "🚫 주문취소 요청" : "↩️ 반품 요청") +
      "\n\n" + itemName +
      "\n" + rowAmount + "원" +
      "\n주문번호: " + orderId +
      "\n사유: " + (reason || "-") +
      (notifyLine ? "\n\n" + notifyLine : "")
  );

  return jsonOutput({ ok: true, newStatus: newStatus });
}

// 적립금 제도 시행일 — 이보다 전에 주문일시가 찍힌 주문은(그 당시엔 적립 제도가 없었으므로)
// 나중에 구매확정되더라도 소급 적립하지 않는다.
const REWARD_PROGRAM_START = new Date("2026-11-09T00:00:00+09:00");

// lib/benefitExclusions.js 의 목록과 같게 유지한다. 미끼 상품은 적립·사용 대상이 아니다.
var BENEFIT_EXCLUDED_PRODUCT_IDS = { p079: true, p001: true };
var REWARD_EXCLUDED_MARK = "[적립제외]";

function isBenefitExcludedProduct(productId) {
  var id = String(productId || "").replace(/^\s+|\s+$/g, "");
  return BENEFIT_EXCLUDED_PRODUCT_IDS[id] === true;
}

// Next.js가 rewardExcluded를 실어 보내거나, 상품 id가 제외 목록에 있으면 그 줄은 적립하지 않는다.
function lineExcludesReward(it) {
  return !!(it && (it.rewardExcluded === true || isBenefitExcludedProduct(it.productId)));
}

// 주문이 구매확정되면 결제수단(계좌이체/카드) 상관없이 그 줄(품목) 금액의 1%를
// 적립해준다. 적립금 제도 시행일 전에 들어온 주문은 적립 대상이 아니다. 주문 접수 때
// "[적립제외]"가 수정이력에 남은 줄(미끼 상품)도 적립하지 않는다.
// 적립된 금액(0이면 적립 없음)을 반환한다.
function awardBankTransferReward(sheet, rowNum) {
  const row = sheet.getRange(rowNum, 1, 1, 22).getValues()[0];
  const history = String(row[21] || ""); // 수정이력
  if (history.indexOf(REWARD_EXCLUDED_MARK) !== -1) return 0;
  const orderedAt = new Date(row[1]); // 주문일시
  if (isNaN(orderedAt.getTime()) || orderedAt < REWARD_PROGRAM_START) return 0;
  const amount = Number(row[13]) || 0; // 합계금액
  const reward = Math.floor(amount * 0.01);
  if (reward <= 0) return 0;
  adjustRewardPoints(row[4], reward); // 발송인 전화번호
  return reward;
}

// ── 가입 후 첫 주문 추가 적립(웰컴 적립) ──
// 가입 후 "진짜 첫 주문"(취소/반품으로 전부 빠진 주문은 제외)이 3만원 이상이면 2,000원을
// 추가 적립한다(결제수단 무관, 계좌이체 1% 적립과는 별개로 더해짐). 이번 주문 결제금액에서
// 바로 깎이지 않고 적립금으로만 쌓여서 다음 주문부터 쓸 수 있다. 회원마다 평생 1번만
// 지급되며, 한 번 "첫 주문이 뭔지" 판정이 끝나면(지급 여부와 무관하게) 다시 판정하지 않는다.
// 미끼 상품(BENEFIT_EXCLUDED_PRODUCT_IDS) 금액은 3만원 계산에서도 빠진다.
//
// 이 판정은 한 주문의 모든 품목(행)이 "최종 상태"(구매확정/취소완료/반품완료/교환완료)가
// 됐을 때만 의미가 있으므로, 품목 하나가 최종 상태로 바뀔 때마다(고객의 구매확정, 72시간
// 자동 구매확정, 카드결제 자동 취소, 사장님이 시트에서 직접 취소완료/반품완료/교환완료로
// 바꾸는 경우 전부) 호출해서 그때마다 다시 확인한다 — 아직 더 이른 주문이 진행 중이면
// 판정을 미루고, 다음에 그 주문이 끝날 때 다시 평가된다.
//
// 회원 시트 9번째 열(I열, "첫주문적립판정")에 결과를 적어 중복 지급을 막는다. 이 열이
// 비어있지 않으면(판정 완료) 더 이상 평가하지 않는다 — 회원 시트에 I열을 미리
// 추가해주세요(헤더: 첫주문적립판정).
const WELCOME_BONUS_AMOUNT = 2000;
const WELCOME_BONUS_MIN_ORDER_AMOUNT = 30000;
const FINAL_ORDER_STATUSES = { "구매확정": true, "취소완료": true, "반품완료": true, "교환완료": true };
const CANCELLED_ORDER_STATUSES = { "취소완료": true, "반품완료": true };

function tryFirstOrderBonus(sheet, rowNum) {
  try {
    const row = sheet.getRange(rowNum, 1, 1, 22).getValues()[0];
    const orderStatus = String(row[15] || "").trim(); // 발주 상태
    if (!FINAL_ORDER_STATUSES[orderStatus]) return; // 이 품목이 아직 최종 상태가 아니면 평가할 필요 없음

    const memberSheetId = PropertiesService.getScriptProperties().getProperty("MEMBER_SHEET_ID");
    if (!memberSheetId) return;
    const phone = String(row[4] || "").replace(/[^0-9]/g, ""); // 발송인 전화번호
    if (!phone) return;

    const memberSheet = SpreadsheetApp.openById(memberSheetId).getSheets()[0];
    const memberRow = findMemberRow(memberSheet, phone);
    if (memberRow === -1) return; // 회원이 아니면(비회원 주문) 대상 아님

    const flagCell = memberSheet.getRange(memberRow, 9); // 첫주문적립판정
    if (String(flagCell.getValue() || "").trim()) return; // 이미 판정 끝남(지급됐든 안 됐든)

    const signupAtRaw = memberSheet.getRange(memberRow, 3).getValue(); // 가입일시
    const signupAt = signupAtRaw ? new Date(signupAtRaw) : null;

    const orderData = sheet.getDataRange().getValues();
    const byOrder = {}; // orderId -> { orderedAt, rows: [{ status, amount, excluded }] }
    for (let i = 1; i < orderData.length; i++) {
      const r = orderData[i];
      const rPhone = String(r[4] || "").replace(/[^0-9]/g, "");
      if (rPhone !== phone) continue;
      const orderedAt = new Date(r[1]);
      if (isNaN(orderedAt.getTime())) continue;
      if (signupAt && !isNaN(signupAt.getTime()) && orderedAt < signupAt) continue; // 가입 전 주문은 대상 아님
      const orderId = String(r[0] || "").trim();
      if (!orderId) continue;
      if (!byOrder[orderId]) byOrder[orderId] = { orderedAt: orderedAt, rows: [] };
      byOrder[orderId].rows.push({
        status: String(r[15] || "").trim(),
        amount: Number(r[13]) || 0,
        excluded: String(r[21] || "").indexOf(REWARD_EXCLUDED_MARK) !== -1,
      });
    }

    const orderIds = Object.keys(byOrder).sort(function (a, b) {
      return byOrder[a].orderedAt - byOrder[b].orderedAt;
    });

    for (let j = 0; j < orderIds.length; j++) {
      const entry = byOrder[orderIds[j]];
      let allFinal = true;
      let hasValidLine = false;
      let total = 0;
      for (let k = 0; k < entry.rows.length; k++) {
        const line = entry.rows[k];
        if (!FINAL_ORDER_STATUSES[line.status]) { allFinal = false; break; }
        if (CANCELLED_ORDER_STATUSES[line.status]) continue; // 취소·반품된 줄은 금액에서도 제외
        hasValidLine = true;
        if (!line.excluded) total += line.amount;
      }
      if (!allFinal) return; // 이보다 먼저 들어온 주문이 아직 진행 중이면 판정을 미룬다
      if (!hasValidLine) continue; // 전부 취소·반품된 주문은 "주문"으로 안 치고 다음 주문을 본다

      // 가입 후 유효한 품목이 하나라도 있는, 가장 이른 주문을 찾았다 — 이게 "첫 주문"이다.
      const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
      const qualifies = total >= WELCOME_BONUS_MIN_ORDER_AMOUNT;
      flagCell.setValue(timestamp + (qualifies ? " 지급(" + orderIds[j] + ")" : " 미달(" + orderIds[j] + ")"));
      if (qualifies) {
        adjustRewardPoints(phone, WELCOME_BONUS_AMOUNT);
        const historyEntry = timestamp + " [적립금] 첫 주문 추가 적립 " + WELCOME_BONUS_AMOUNT + "원 (다음 주문부터 사용 가능)";
        const historyCell = sheet.getRange(rowNum, 22);
        const prevHistory = String(historyCell.getValue() || "").trim();
        historyCell.setValue(prevHistory ? prevHistory + "\n" + historyEntry : historyEntry);
      }
      return;
    }
  } catch (err) {
    // 조용히 실패 — 다른 품목이 다음에 최종 상태가 될 때 다시 평가된다
  }
}

/**
 * 고객이 "내 주문 확인"에서 "구매확정" 버튼을 눌렀을 때 호출됨 (action: "confirmPurchase").
 * body: { orderId, requesterPhone, itemIndex }
 * "배송완료" 상태인 상품만 구매확정할 수 있다. 자동 구매확정(배송완료 후 72시간 경과)은
 * autoConfirmPurchases 참고.
 */
function handleConfirmPurchase(body) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const data = sheet.getDataRange().getValues();
  const orderId = String(body.orderId || "").trim();
  const requesterPhone = String(body.requesterPhone || "").replace(/[^0-9]/g, "");
  const itemIndex = Number(body.itemIndex);

  const rowNumbers = [];
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === orderId) rowNumbers.push(i + 1);
  }
  if (rowNumbers.length === 0) {
    return jsonOutput({ ok: false, error: "주문을 찾을 수 없어요." });
  }

  const firstRow = data[rowNumbers[0] - 1];
  const senderPhone = String(firstRow[4] || "").replace(/[^0-9]/g, "");
  if (!requesterPhone || senderPhone !== requesterPhone) {
    return jsonOutput({ ok: false, error: "본인 주문만 요청할 수 있어요." });
  }

  const targetRowNum = rowNumbers[itemIndex];
  if (!targetRowNum) {
    return jsonOutput({ ok: false, error: "상품을 찾을 수 없어요." });
  }

  const currentStatus = String(sheet.getRange(targetRowNum, 16).getValue()).trim();
  if (currentStatus !== "배송완료") {
    return jsonOutput({ ok: false, error: "배송완료된 상품만 구매확정할 수 있어요." });
  }

  sheet.getRange(targetRowNum, 16).setValue("구매확정");
  SpreadsheetApp.flush(); // 적립금 계산이 실패해도 구매확정 처리 자체는 반드시 저장되도록 먼저 커밋한다

  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
  let historyEntry = timestamp + " [고객] 구매확정";
  let reward = 0;
  try {
    reward = awardBankTransferReward(sheet, targetRowNum);
    if (reward > 0) historyEntry += "\n" + timestamp + " [적립금] " + reward + "원 적립 (구매확정 1%)";
  } catch (err) {
    historyEntry += "\n" + timestamp + " [적립금] 적립 실패: " + err + " — 수동으로 확인해주세요.";
  }

  const historyCell = sheet.getRange(targetRowNum, 22);
  const prevHistory = String(historyCell.getValue() || "").trim();
  historyCell.setValue(prevHistory ? prevHistory + "\n" + historyEntry : historyEntry);

  tryFirstOrderBonus(sheet, targetRowNum);

  triggerRevalidate("orders");

  return jsonOutput({ ok: true, newStatus: "구매확정" });
}

/**
 * 간단 트리거(설치 필요 없음) — 시트에서 발주 상태(16번째 열)를 직접 "배송완료"로 바꾸면
 * 자동으로 배송완료일시(17번째 열)를 기록한다. autoConfirmPurchases가 이 값으로 72시간
 * 경과 여부를 계산한다. 사장님이 발주 상태를 "취소완료"/"반품완료"/"교환완료"/"구매확정"으로
 * 직접 바꾸는 경우(토스 자동취소·고객 구매확정 등 스크립트가 바꾸는 경우는 각 함수에서 이미
 * 직접 호출하므로 여기서는 중복 호출 안 됨)에도 첫 주문 추가 적립 판정을 다시 확인한다.
 */
function onEdit(e) {
  const range = e.range;
  const sheet = range.getSheet();
  if (sheet.getIndex() !== 1) return; // 매입현황시트(첫 번째 시트)만 처리
  if (range.getRow() === 1) return; // 헤더 행은 무시

  const editedCol = 16; // 발주 상태
  const startCol = range.getColumn();
  const endCol = startCol + range.getNumColumns() - 1;
  if (editedCol < startCol || editedCol > endCol) return;

  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
  const numRows = range.getNumRows();
  for (let i = 0; i < numRows; i++) {
    const row = range.getRow() + i;
    if (row === 1) continue;
    const value = String(sheet.getRange(row, editedCol).getValue()).trim();
    if (value === "배송완료") {
      sheet.getRange(row, 17).setValue(timestamp);
    }
    if (FINAL_ORDER_STATUSES[value]) {
      tryFirstOrderBonus(sheet, row);
    }
  }
}

/**
 * ── 자동 구매확정 설정 (선택, 안 해도 고객이 직접 "구매확정" 버튼을 눌러서 확정 가능) ──
 * 발주 상태가 "배송완료"로 바뀐 지 72시간이 지나면 자동으로 "구매확정"으로 바꾼다.
 * 매일 한 번 실행되게 하려면:
 *   1) 이 Apps Script 편집기에서 왼쪽 시계 아이콘(트리거) 클릭
 *   2) 우측 하단 "트리거 추가" 클릭
 *   3) 실행할 함수: autoConfirmPurchases / 이벤트 소스: 시간 기반 / 시간 기반 트리거 유형: 일 타이머 선택 후 원하는 시간대 지정 → 저장
 * 등록 안 해도 고객이 "내 주문 확인"에서 직접 "구매확정" 버튼을 누르면 정상 동작한다.
 */
function autoConfirmPurchases() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const data = sheet.getDataRange().getValues();
  const now = new Date();
  const timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
  let changedAny = false;

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const orderStatus = String(row[15] || "").trim();
    if (orderStatus !== "배송완료") continue;
    const deliveredAt = row[16];
    if (!deliveredAt) {
      // 운영봇 등 프로그램이 상태를 바꾸면 onEdit이 안 돌아 날짜가 비어 있다. 지금 시각을
      // 채워 두면 72시간 뒤 실행 때 구매확정·적립으로 이어진다.
      sheet.getRange(i + 1, 17).setValue(timestamp);
      continue;
    }
    const deliveredDate = new Date(deliveredAt);
    if (isNaN(deliveredDate.getTime())) continue;
    const hoursPassed = (now - deliveredDate) / (1000 * 60 * 60);
    if (hoursPassed < 72) continue;

    const rowNum = i + 1;
    sheet.getRange(rowNum, 16).setValue("구매확정");
    SpreadsheetApp.flush(); // 적립금 계산이 실패해도 이 행의 구매확정 처리는 반드시 저장되도록 먼저 커밋한다

    let historyEntry = timestamp + " [자동] 배송완료 72시간 경과로 구매확정 처리";
    try {
      const reward = awardBankTransferReward(sheet, rowNum);
      if (reward > 0) historyEntry += "\n" + timestamp + " [적립금] " + reward + "원 적립 (구매확정 1%)";
    } catch (err) {
      historyEntry += "\n" + timestamp + " [적립금] 적립 실패: " + err + " — 수동으로 확인해주세요.";
    }

    const historyCell = sheet.getRange(rowNum, 22);
    const prevHistory = String(historyCell.getValue() || "").trim();
    historyCell.setValue(prevHistory ? prevHistory + "\n" + historyEntry : historyEntry);

    tryFirstOrderBonus(sheet, rowNum);
    changedAny = true;
  }

  if (awardMissedRewards(sheet, timestamp)) changedAny = true;

  if (changedAny) triggerRevalidate("orders");
}

// "구매확정"인데 1% 적립 기록이 없는 줄을 찾아 적립한다. 시트에서 직접 구매확정을 고르면
// onEdit(간단 트리거)이 회원 시트를 열 권한이 없어 적립하지 못하므로, 매일 실행에서 챙긴다.
// 수정이력의 "(구매확정 1%)" 표시로 중복을 막는다. 적립하면 안 되는 줄은 수정이력에
// "[적립제외]"를 적어 두면 건너뛴다.
function awardMissedRewards(sheet, timestamp) {
  const data = sheet.getDataRange().getValues();
  let awardedAny = false;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][15] || "").trim() !== "구매확정") continue;
    const history = String(data[i][21] || "").trim();
    if (history.indexOf("(구매확정 1%)") !== -1) continue;
    const rowNum = i + 1;
    try {
      const reward = awardBankTransferReward(sheet, rowNum); // 시행일 전·적립제외 줄은 0
      if (reward <= 0) continue;
      const entry = timestamp + " [적립금] " + reward + "원 적립 (구매확정 1%)";
      sheet.getRange(rowNum, 22).setValue(history ? history + "\n" + entry : entry);
      SpreadsheetApp.flush();
      awardedAny = true;
    } catch (err) {
      continue; // 다음 날 실행에서 다시 시도한다
    }
    tryFirstOrderBonus(sheet, rowNum);
  }
  return awardedAny;
}

/**
 * 토스페이먼츠 결제취소 API 호출. paymentKey가 없거나 TOSS_SECRET_KEY 속성이 설정 안 돼
 * 있으면 호출하지 않고 바로 실패로 반환한다(기존처럼 수동 처리하라는 뜻).
 * cancelAmount를 생략하면 전액 취소, 지정하면 그 금액만큼만 부분 취소한다.
 *
 * CANCEL_PROXY_URL 스크립트 속성이 설정돼 있으면 토스를 직접 호출하지 않고 그 주소
 * (Vercel의 app/api/payment/cancel)를 거친다 — 구글 인프라 IP가 토스의 "허용 국가/IP"
 * 보안 정책에 막히는 걸 피하기 위함. 설정 안 해놨으면 기존처럼 토스 API를 직접 호출한다.
 */
function cancelTossPayment(paymentKey, reason, cancelAmount) {
  if (!paymentKey) {
    return { ok: false, error: "이 주문에 저장된 결제키가 없어요" };
  }
  const secretKey = PropertiesService.getScriptProperties().getProperty("TOSS_SECRET_KEY");
  if (!secretKey) {
    return { ok: false, error: "TOSS_SECRET_KEY 스크립트 속성이 설정 안 돼 있어요" };
  }

  const proxyUrl = PropertiesService.getScriptProperties().getProperty("CANCEL_PROXY_URL");

  try {
    if (proxyUrl) {
      const res = UrlFetchApp.fetch(proxyUrl, {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify({
          secretKey: secretKey,
          paymentKey: paymentKey,
          reason: reason || "고객 요청",
          cancelAmount: cancelAmount || undefined,
        }),
        muteHttpExceptions: true,
      });
      const body = JSON.parse(res.getContentText() || "{}");
      if (body.ok) return { ok: true };
      return { ok: false, error: body.error || ("프록시 응답 " + res.getResponseCode()) };
    }

    const payload = { cancelReason: reason || "고객 요청" };
    if (cancelAmount) payload.cancelAmount = cancelAmount;

    const res = UrlFetchApp.fetch("https://api.tosspayments.com/v1/payments/" + paymentKey + "/cancel", {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Basic " + Utilities.base64Encode(secretKey + ":") },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    });
    const code = res.getResponseCode();
    if (code >= 200 && code < 300) return { ok: true };
    const body = JSON.parse(res.getContentText());
    // 이미 취소된 결제(ALREADY_CANCELED_PAYMENT)는 토스 쪽엔 취소가 반영됐는데 우리 시트만
    // 그걸 놓친 경우(예: 이전 시도가 권한 문제로 응답을 못 받았지만 실제로는 처리됐던 경우)다.
    // 원하는 최종 상태(취소됨)는 이미 맞으므로 실패가 아니라 성공으로 취급한다.
    if (body.code === "ALREADY_CANCELED_PAYMENT") return { ok: true };
    return { ok: false, error: body.message || ("토스 API 응답 " + code) };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

/**
 * 주문이 생성·수정될 때마다 호출해서, 60초 캐시를 기다리지 않고 홈페이지의
 * "내 주문 확인"이 바로 최신 상태로 보이게 한다(REVALIDATE_URL/REVALIDATE_SECRET
 * 스크립트 속성 설정 시에만 동작 — 선택 기능, 안 해도 기존처럼 최대 60초 뒤에 반영됨).
 * 설정하려면:
 *   1) 이 Apps Script 편집기에서 왼쪽 톱니바퀴(프로젝트 설정) 클릭
 *   2) "스크립트 속성" 항목에서 "스크립트 속성 추가"를 두 번 — REVALIDATE_URL(예:
 *      https://dandan-shop.co.kr/api/revalidate), REVALIDATE_SECRET(Vercel의
 *      REVALIDATE_SECRET과 동일한 값, 아무 랜덤 문자열로 만들면 됨)
 */
/**
 * 텔레그램 알림 — 고객이 취소·반품을 요청하면(handleStatusRequest) 즉시 사장님께 보낸다.
 * 특히 토스 자동취소가 실패한 경우(API 정책 등)는 사람이 직접 확인해야 하므로 바로 알림이
 * 와야 의미가 있다. 둘 다 없으면 조용히 건너뛴다(선택 기능 — 알림 실패해도 취소·반품
 * 처리 자체엔 영향 없음, lib/telegram.js의 sendTelegramMessage와 같은 설계).
 * 설정하려면:
 *   1) 이 Apps Script 편집기에서 왼쪽 톱니바퀴(프로젝트 설정) 클릭
 *   2) "스크립트 속성" 항목에서 "스크립트 속성 추가"를 두 번 — TELEGRAM_BOT_TOKEN,
 *      TELEGRAM_CHAT_ID (둘 다 Vercel에 이미 설정된 값과 동일하게 — 새로 만들 필요 없음)
 */
function sendTelegramMessage(text) {
  const token = PropertiesService.getScriptProperties().getProperty("TELEGRAM_BOT_TOKEN");
  const chatId = PropertiesService.getScriptProperties().getProperty("TELEGRAM_CHAT_ID");
  if (!token || !chatId) return;
  try {
    UrlFetchApp.fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({ chat_id: chatId, text: text }),
      muteHttpExceptions: true,
    });
  } catch (err) {
    // 알림 실패해도 취소·반품 처리 자체엔 영향 없음
  }
}

function triggerRevalidate(tag) {
  const url = PropertiesService.getScriptProperties().getProperty("REVALIDATE_URL");
  const secret = PropertiesService.getScriptProperties().getProperty("REVALIDATE_SECRET");
  if (!url || !secret) return;
  try {
    UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({ tag: tag, secret: secret }),
      muteHttpExceptions: true,
    });
  } catch (err) {
    // 실패해도 주문 자체엔 영향 없음 — 기존처럼 최대 60초 뒤 캐시로 반영됨
  }
}

// 회원 시트에서 전화번호로 행을 찾는다. 못 찾으면 -1.
function findMemberRow(memberSheet, normalizedPhone) {
  const memberData = memberSheet.getDataRange().getValues();
  for (let i = 1; i < memberData.length; i++) {
    if (String(memberData[i][0]).replace(/[^0-9]/g, "") === normalizedPhone) {
      return i + 1; // 시트 행 번호(1-based)
    }
  }
  return -1;
}

// 회원의 적립금(8번째 열)을 delta만큼 더한다(차감은 음수로). 0 밑으로는 안 내려간다.
// 비회원 전화번호거나 MEMBER_SHEET_ID 설정 안 돼 있으면 조용히 건너뛴다.
function adjustRewardPoints(phone, delta) {
  const memberSheetId = PropertiesService.getScriptProperties().getProperty("MEMBER_SHEET_ID");
  const normalizedPhone = String(phone || "").replace(/[^0-9]/g, "");
  if (!memberSheetId || !normalizedPhone || !delta) return;

  const memberSheet = SpreadsheetApp.openById(memberSheetId).getSheets()[0];
  const memberRow = findMemberRow(memberSheet, normalizedPhone);
  if (memberRow === -1) return;

  const cell = memberSheet.getRange(memberRow, 8);
  const current = Number(cell.getValue()) || 0;
  cell.setValue(Math.max(0, current + delta));
}

function updateMemberStats(phone) {
  const memberSheetId = PropertiesService.getScriptProperties().getProperty("MEMBER_SHEET_ID");
  const normalizedPhone = String(phone || "").replace(/[^0-9]/g, "");
  if (!memberSheetId || !normalizedPhone) return;

  const memberSheet = SpreadsheetApp.openById(memberSheetId).getSheets()[0];
  const memberRow = findMemberRow(memberSheet, normalizedPhone);
  if (memberRow === -1) return; // 회원이 아니면 통계 갱신 안 함

  const orderSheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const orderData = orderSheet.getDataRange().getValues();
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth();

  const yearOrderIds = {};
  const monthOrderIds = {};
  let yearAmount = 0;
  let monthAmount = 0;

  for (let i = 1; i < orderData.length; i++) {
    const row = orderData[i];
    const rowPhone = String(row[4] || "").replace(/[^0-9]/g, ""); // 발송인 전화번호
    if (rowPhone !== normalizedPhone) continue;

    const orderedAt = new Date(row[1]); // 주문일시
    if (isNaN(orderedAt) || orderedAt.getFullYear() !== curYear) continue;

    const orderId = row[0];
    const amount = Number(row[13]) || 0; // 합계금액

    yearOrderIds[orderId] = true;
    yearAmount += amount;

    if (orderedAt.getMonth() === curMonth) {
      monthOrderIds[orderId] = true;
      monthAmount += amount;
    }
  }

  memberSheet.getRange(memberRow, 4, 1, 4).setValues([[
    Object.keys(yearOrderIds).length,
    yearAmount,
    Object.keys(monthOrderIds).length,
    monthAmount,
  ]]);
}


/**
 * ── 주문 진행 안내 문자(발송·배송완료) 호출 ──
 * 사이트의 /api/cron/order-notify 를 1시간마다 불러서 "발송했어요(송장 포함)", "도착했어요(후기 안내)" 문자를
 * 보냅니다. 설정: 프로젝트 설정 > 스크립트 속성에 ORDER_NOTIFY_KEY(= Vercel의 CRON_SECRET과 같은 값)를
 * 넣고, 트리거에서 pingOrderNotify를 "시간 기반 > 1시간마다"로 추가하세요.
 * Vercel 쪽에서 ORDER_NOTIFY_ENABLED=1 을 켜기 전에는 문자를 보내지 않고 대상만 확인하는 점검 모드입니다.
 */
function pingOrderNotify() {
  var key = PropertiesService.getScriptProperties().getProperty("ORDER_NOTIFY_KEY");
  if (!key) return;
  UrlFetchApp.fetch("https://www.dandan-shop.co.kr/api/cron/order-notify", {
    method: "get",
    headers: { Authorization: "Bearer " + key },
    muteHttpExceptions: true,
  });
}
