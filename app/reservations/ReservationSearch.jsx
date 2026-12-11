"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ORDER_STATUS_STYLE, ORDER_STATUS_DEFAULT_STYLE } from "@/lib/catalog";
import { REWARD_EXCLUDED_MARK } from "@/lib/benefitExclusions";
import { trackingUrl } from "@/lib/trackingLinks";

// 주문 진행 단계 표시 — 입금확인중/배송준비중/배송중/배송완료(구매확정 포함)만 단계로 그린다.
const PROGRESS_STEPS = ["주문완료", "배송준비", "배송중", "배송완료"];
const PROGRESS_INDEX = { 입금확인중: 0, 배송준비중: 1, 배송중: 2, 배송완료: 3, 구매확정: 3 };

function OrderProgress({ status }) {
  const current = PROGRESS_INDEX[status];
  if (current === undefined) return null;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", padding: "2px 2px 4px" }} aria-label={`진행 단계: ${status}`}>
      {PROGRESS_STEPS.map((label, i) => (
        <div key={label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, position: "relative" }}>
          {i > 0 && (
            <span
              style={{
                position: "absolute", top: 5, right: "50%", width: "100%", height: 2,
                background: i <= current ? "var(--ink)" : "#d8d4c9",
              }}
            />
          )}
          <span
            style={{
              position: "relative", width: 12, height: 12, borderRadius: "50%",
              background: i <= current ? "var(--ink)" : "#d8d4c9",
              boxShadow: i === current ? "0 0 0 3px rgba(31,42,54,0.18)" : "none",
            }}
          />
          <span style={{ fontSize: 11, color: i <= current ? "var(--ink)" : "var(--muted)", fontWeight: i === current ? 800 : 500 }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

function groupOrders(orders) {
  const map = new Map();
  for (const o of orders) {
    if (!map.has(o.id)) {
      map.set(o.id, {
        id: o.id,
        orderedAt: o.orderedAt,
        senderName: o.senderName,
        senderAddress: o.senderAddress,
        recipientName: o.recipientName,
        recipientPhone: o.recipientPhone,
        recipientAddress: o.recipientAddress,
        paymentStatus: o.paymentStatus,
        note: o.note,
        history: o.history,
        items: [],
        totalAmount: 0,
      });
    }
    const g = map.get(o.id);
    g.items.push(o);
    g.totalAmount += o.totalAmount;
  }
  return Array.from(map.values());
}

export default function ReservationSearch({ orders, myPhone }) {
  const [localOrders, setLocalOrders] = useState(orders);
  const [q, setQ] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [saveState, setSaveState] = useState("idle"); // idle | saving | error
  const [saveError, setSaveError] = useState("");

  const [requestKey, setRequestKey] = useState(null); // `${orderId}-${itemIndex}` — 취소/반품 요청 폼이 열린 항목
  const [requestReason, setRequestReason] = useState("");
  const [requestState, setRequestState] = useState("idle"); // idle | saving | error
  const [requestError, setRequestError] = useState("");

  const [confirmingKey, setConfirmingKey] = useState(null); // `${orderId}-${itemIndex}` — 구매확정 요청 중인 항목

  useEffect(() => {
    setLocalOrders(orders);
  }, [orders]);

  const grouped = useMemo(() => groupOrders(localOrders), [localOrders]);

  const results = useMemo(() => {
    if (!q.trim()) return grouped;
    const needle = q.trim().toLowerCase();
    return grouped.filter(
      (o) =>
        o.id.toLowerCase().includes(needle) ||
        o.recipientName.toLowerCase().includes(needle) ||
        o.senderName.toLowerCase().includes(needle)
    );
  }, [q, grouped]);

  if (!myPhone) {
    return (
      <p style={{ fontSize: 13, color: "var(--muted)" }}>
        <Link href="/login?next=/mypage" style={{ color: "var(--ink)", fontWeight: 700 }}>
          로그인
        </Link>
        하시면 내 주문을 확인할 수 있어요.
      </p>
    );
  }

  const toggleExpand = (order) => {
    if (expandedId === order.id) {
      setExpandedId(null);
      setEditingId(null);
      return;
    }
    setExpandedId(order.id);
    setEditingId(null);
  };

  const startEdit = (order) => {
    setEditingId(order.id);
    setEditForm({
      recipientName: order.recipientName,
      recipientPhone: order.recipientPhone,
      recipientAddress: order.recipientAddress,
      note: order.note,
    });
    setSaveState("idle");
    setSaveError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
    setSaveState("idle");
    setSaveError("");
  };

  const updateField = (k) => (e) => setEditForm((f) => ({ ...f, [k]: e.target.value }));

  const saveEdit = async (order) => {
    if (!editForm.recipientName.trim() || !editForm.recipientPhone.trim() || !editForm.recipientAddress.trim()) {
      setSaveState("error");
      setSaveError("수취인 성함/전화번호/주소는 비워둘 수 없어요.");
      return;
    }
    setSaveState("saving");
    setSaveError("");
    try {
      const res = await fetch("/api/order/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          recipientName: editForm.recipientName.trim(),
          recipientPhone: editForm.recipientPhone.trim(),
          recipientAddress: editForm.recipientAddress.trim(),
          note: editForm.note.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "수정에 실패했어요.");

      setLocalOrders((prev) =>
        prev.map((o) => {
          if (o.id !== order.id) return o;
          const next = {
            ...o,
            recipientName: editForm.recipientName.trim(),
            recipientPhone: editForm.recipientPhone.trim(),
            recipientAddress: editForm.recipientAddress.trim(),
            note: editForm.note.trim(),
          };
          if (data.changed && data.historyEntry) {
            next.history = o.history ? `${o.history}\n${data.historyEntry}` : data.historyEntry;
          }
          return next;
        })
      );
      setEditingId(null);
      setEditForm(null);
      setSaveState("idle");
    } catch (err) {
      setSaveState("error");
      setSaveError(err.message || "수정 중 오류가 발생했어요.");
    }
  };

  const openRequestForm = (order, itemIndex) => {
    setRequestKey(`${order.id}-${itemIndex}`);
    setRequestReason("");
    setRequestState("idle");
    setRequestError("");
  };

  const closeRequestForm = () => {
    setRequestKey(null);
    setRequestReason("");
    setRequestState("idle");
    setRequestError("");
  };

  const submitStatusRequest = async (order, itemIndex, type) => {
    setRequestState("saving");
    setRequestError("");
    try {
      const res = await fetch("/api/order/request-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, itemIndex, type, reason: requestReason.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "요청에 실패했어요.");

      setLocalOrders((prev) => {
        const next = [...prev];
        let seen = -1;
        for (let i = 0; i < next.length; i++) {
          if (next[i].id !== order.id) continue;
          seen += 1;
          if (seen === itemIndex) {
            next[i] = { ...next[i], orderStatus: data.newStatus };
            break;
          }
        }
        return next;
      });
      closeRequestForm();
    } catch (err) {
      setRequestState("error");
      setRequestError(err.message || "요청 중 오류가 발생했어요.");
    }
  };

  const submitConfirmPurchase = async (order, itemIndex) => {
    const key = `${order.id}-${itemIndex}`;
    setConfirmingKey(key);
    try {
      const res = await fetch("/api/order/confirm-purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, itemIndex }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "구매확정에 실패했어요.");

      setLocalOrders((prev) => {
        const next = [...prev];
        let seen = -1;
        for (let i = 0; i < next.length; i++) {
          if (next[i].id !== order.id) continue;
          seen += 1;
          if (seen === itemIndex) {
            next[i] = { ...next[i], orderStatus: data.newStatus };
            break;
          }
        }
        return next;
      });
    } catch (err) {
      alert(err.message || "구매확정 중 오류가 발생했어요.");
    } finally {
      setConfirmingKey(null);
    }
  };

  return (
    <div>
      <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>
        로그인하신 계정({myPhone})으로 접수된 내 주문만 보여드려요.
      </p>

      <input
        className="input"
        placeholder="주문번호(예: ORD-260907-8287-0001) 또는 발송인/수취인 성함으로 내 주문 검색"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {q.trim() && results.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>일치하는 주문이 없어요.</p>
        )}
        {!q.trim() && results.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>아직 접수된 주문이 없어요.</p>
        )}
        {results.map((order) => {
          const isExpanded = expandedId === order.id;
          const isEditing = editingId === order.id;
          const canEdit = order.paymentStatus === "입금대기";
          const historyLines = order.history
            ? order.history.split("\n").filter((line) => line && !line.includes(REWARD_EXCLUDED_MARK))
            : [];

          // 주문 상품 전체가 취소/반품/교환됐으면, 더 이상 의미 없는 결제상태("카드결제완료" 등)
          // 대신 그 최종 상태를 맨 위 배지에 보여준다. 일부만 취소된 경우는 헷갈리지 않도록
          // 기존처럼 결제상태를 그대로 보여준다.
          const allSameOrderStatus =
            order.items.length > 0 && order.items.every((it) => it.orderStatus === order.items[0].orderStatus);
          const finalOrderStatus = order.items[0]?.orderStatus;
          const showFinalStatus =
            allSameOrderStatus && ["구매확정", "취소완료", "반품완료", "교환완료"].includes(finalOrderStatus);
          const topBadgeText = showFinalStatus ? finalOrderStatus : order.paymentStatus;
          const topBadgeStyle = showFinalStatus
            ? ORDER_STATUS_STYLE[finalOrderStatus] || ORDER_STATUS_DEFAULT_STYLE
            : { bg: "#fff", fg: "var(--ink)", border: "var(--ink)" };

          return (
            <div key={order.id} className="card" style={{ flexDirection: "column", alignItems: "flex-start", gap: 0, padding: 0, overflow: "hidden" }}>
              <button
                onClick={() => toggleExpand(order)}
                style={{
                  width: "100%",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{order.id}</div>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>{order.orderedAt}</span>
                </div>
                <div style={{ fontSize: 13, color: "var(--text)" }}>
                  {order.items.length > 1 ? `상품 ${order.items.length}건` : order.items[0]?.item}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                  <span className="badge" style={{ background: topBadgeStyle.bg, color: topBadgeStyle.fg, borderColor: topBadgeStyle.border }}>
                    {topBadgeText}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    {order.totalAmount.toLocaleString()}원 · {isExpanded ? "닫기" : "상세보기"}
                  </span>
                </div>
              </button>

              {isExpanded && (
                <div style={{ width: "100%", padding: "0 14px 14px", display: "flex", flexDirection: "column", gap: 10, borderTop: "1px solid var(--line)" }}>
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 4 }}>발송인(주문자)</div>
                    <div style={{ fontSize: 13 }}>{order.senderName}</div>
                    <div style={{ fontSize: 13, color: "var(--muted)" }}>{order.senderAddress}</div>
                  </div>

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)" }}>수취인(받는 분)</div>
                      {canEdit && !isEditing && (
                        <button
                          onClick={() => startEdit(order)}
                          style={{ fontSize: 12, fontWeight: 700, color: "var(--ink)", background: "none", border: "none", cursor: "pointer" }}
                        >
                          수정하기
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <input className="input" value={editForm.recipientName} onChange={updateField("recipientName")} placeholder="수취인 성함" />
                        <input className="input" value={editForm.recipientPhone} onChange={updateField("recipientPhone")} placeholder="수취인 전화번호" />
                        <input className="input" value={editForm.recipientAddress} onChange={updateField("recipientAddress")} placeholder="수취인 주소" />
                        <label style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginTop: 4 }}>비고</label>
                        <textarea
                          className="input"
                          value={editForm.note}
                          onChange={updateField("note")}
                          rows={2}
                          style={{ resize: "vertical" }}
                          placeholder="배송/포장 관련 요청사항 (선택)"
                        />
                        {saveState === "error" && <p style={{ color: "var(--error)", fontSize: 12, margin: 0 }}>{saveError}</p>}
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            className="btn"
                            style={{ flex: 1, background: "#fff", color: "var(--ink)", border: "1px solid var(--line)" }}
                            onClick={cancelEdit}
                            disabled={saveState === "saving"}
                          >
                            취소
                          </button>
                          <button className="btn" style={{ flex: 1 }} onClick={() => saveEdit(order)} disabled={saveState === "saving"}>
                            {saveState === "saving" ? "저장 중…" : "저장"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize: 13 }}>{order.recipientName}</div>
                        <div style={{ fontSize: 13, color: "var(--muted)" }}>{order.recipientPhone}</div>
                        <div style={{ fontSize: 13, color: "var(--muted)" }}>{order.recipientAddress}</div>
                      </>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 4 }}>주문 상품</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {order.items.map((it, i) => {
                        const s = ORDER_STATUS_STYLE[it.orderStatus] || ORDER_STATUS_DEFAULT_STYLE;
                        const key = `${order.id}-${i}`;
                        const canCancel = ["입금확인중", "배송준비중"].includes(it.orderStatus);
                        const canReturn = it.orderStatus === "배송완료";
                        const canConfirmPurchase = it.orderStatus === "배송완료";
                        const isRequesting = requestKey === key;
                        const isConfirming = confirmingKey === key;
                        const showReviewLink = ["배송완료", "구매확정"].includes(it.orderStatus) && it.productId;
                        return (
                          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6, padding: "8px 10px", background: "var(--line)", borderRadius: 4 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                              <span>{it.item}</span>
                              <span style={{ fontWeight: 700 }}>{it.totalAmount.toLocaleString()}원</span>
                            </div>
                            <OrderProgress status={it.orderStatus} />
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <span className="badge" style={{ background: s.bg, color: s.fg, borderColor: s.border }}>{it.orderStatus}</span>
                              {it.trackingNumber && (
                                <span style={{ fontSize: 12, color: "var(--muted)" }}>{it.courier} {it.trackingNumber}</span>
                              )}
                              {it.trackingNumber && ["배송중", "배송완료"].includes(it.orderStatus) && (
                                <a
                                  href={trackingUrl(it.courier, it.trackingNumber)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="badge"
                                  style={{ border: "1px solid var(--ink)", background: "#fff", color: "var(--ink)", fontWeight: 700 }}
                                >
                                  배송 조회
                                </a>
                              )}
                              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                {showReviewLink && (
                                  <Link
                                    href={`/product/${it.productId}?review=1#reviews`}
                                    className="badge"
                                    style={{
                                      background: "var(--ink)",
                                      color: "#fff",
                                      fontWeight: 800,
                                      display: "inline-flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      minHeight: 44,
                                      padding: "0 16px",
                                    }}
                                  >
                                    리뷰 쓰기 · 첫 사진 후기 1,000원
                                  </Link>
                                )}
                                {canConfirmPurchase && (
                                  <button
                                    onClick={() => submitConfirmPurchase(order, i)}
                                    className="badge"
                                    disabled={isConfirming}
                                    style={{
                                      border: "1px solid var(--ink)",
                                      background: "var(--ink)",
                                      color: "#fff",
                                      cursor: isConfirming ? "default" : "pointer",
                                      fontWeight: 700,
                                      opacity: isConfirming ? 0.6 : 1,
                                      display: "inline-flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      minHeight: 44,
                                      padding: "0 16px",
                                    }}
                                  >
                                    {isConfirming ? "처리 중…" : "구매확정요청"}
                                  </button>
                                )}
                                {(canCancel || canReturn) && !isRequesting && (
                                  <button
                                    onClick={() => openRequestForm(order, i)}
                                    className="badge"
                                    style={{
                                      border: "1px solid var(--ink)",
                                      background: "#fff",
                                      color: "var(--ink)",
                                      cursor: "pointer",
                                      fontWeight: 700,
                                      display: "inline-flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      minHeight: 44,
                                      padding: "0 16px",
                                    }}
                                  >
                                    {canCancel ? "취소 요청" : "반품 요청"}
                                  </button>
                                )}
                              </div>
                            </div>

                            {isRequesting && (
                              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 2 }}>
                                <textarea
                                  className="input"
                                  rows={2}
                                  placeholder="사유를 알려주시면 처리에 도움이 돼요 (선택)"
                                  value={requestReason}
                                  onChange={(e) => setRequestReason(e.target.value)}
                                  style={{ resize: "vertical", fontSize: 13 }}
                                />
                                {requestState === "error" && (
                                  <p style={{ color: "var(--error)", fontSize: 12, margin: 0 }}>{requestError}</p>
                                )}
                                <div style={{ display: "flex", gap: 6 }}>
                                  <button
                                    className="btn"
                                    style={{ flex: 1, background: "#fff", color: "var(--ink)", border: "1px solid var(--line)", padding: "8px 10px", fontSize: 12 }}
                                    onClick={closeRequestForm}
                                    disabled={requestState === "saving"}
                                  >
                                    닫기
                                  </button>
                                  <button
                                    className="btn"
                                    style={{ flex: 1, background: "var(--ink)", padding: "8px 10px", fontSize: 12 }}
                                    onClick={() => submitStatusRequest(order, i, canCancel ? "cancel" : "return")}
                                    disabled={requestState === "saving"}
                                  >
                                    {requestState === "saving" ? "접수 중…" : canCancel ? "취소 요청 보내기" : "반품 요청 보내기"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {!isEditing && (
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 4 }}>비고</div>
                      <div style={{ fontSize: 13, color: order.note ? "var(--ink)" : "var(--muted)" }}>
                        {order.note || "(없음)"}
                      </div>
                    </div>
                  )}

                  {historyLines.length > 0 && (
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 4 }}>수정이력</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        {historyLines.map((line, i) => (
                          <div key={i} style={{ fontSize: 12, color: "var(--muted)" }}>{line}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!canEdit && !isEditing && (
                    <p style={{ fontSize: 12, color: "var(--muted)", margin: 0 }}>
                      입금 확인 후에는 직접 수정할 수 없어요. 변경이 필요하면 카톡으로 문의해주세요.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
